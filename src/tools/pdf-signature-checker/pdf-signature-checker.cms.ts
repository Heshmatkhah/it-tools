import { sha1, sha256, sha384, sha512 } from 'hash-wasm';
import forge from 'node-forge';
import {
  type DerElement,
  areEqual,
  readDer,
  readDerChildren,
  readOctetString,
  toBinaryString,
  toHex,
} from './pdf-signature-checker.binary';

// Everything here is plain JavaScript or WebAssembly: the crypto.subtle of browsers is not available when the app
// is served without https, as it often is on a local network.

const OID = {
  signedData: '1.2.840.113549.1.7.2',
  timestampInfo: '1.2.840.113549.1.9.16.1.4',
  messageDigest: '1.2.840.113549.1.9.4',
  signingTime: '1.2.840.113549.1.9.5',
  timestampToken: '1.2.840.113549.1.9.16.2.14',
  rsaPss: '1.2.840.113549.1.1.10',
};

interface HashAlgorithm {
  name: string;
  hash: (data: Uint8Array) => Promise<string>;
  forge: { create: () => forge.md.MessageDigest };
}

const algorithms: Record<'sha1' | 'sha256' | 'sha384' | 'sha512', HashAlgorithm> = {
  sha1: { name: 'SHA-1', hash: sha1, forge: forge.md.sha1 },
  sha256: { name: 'SHA-256', hash: sha256, forge: forge.md.sha256 },
  sha384: { name: 'SHA-384', hash: sha384, forge: forge.md.sha384 },
  sha512: { name: 'SHA-512', hash: sha512, forge: forge.md.sha512 },
};

const hashAlgorithms: Record<string, HashAlgorithm> = {
  '1.3.14.3.2.26': algorithms.sha1,
  '2.16.840.1.101.3.4.2.1': algorithms.sha256,
  '2.16.840.1.101.3.4.2.2': algorithms.sha384,
  '2.16.840.1.101.3.4.2.3': algorithms.sha512,
};
const ecdsaAlgorithms: Record<string, HashAlgorithm> = {
  '1.2.840.10045.4.1': algorithms.sha1,
  '1.2.840.10045.4.3.2': algorithms.sha256,
  '1.2.840.10045.4.3.3': algorithms.sha384,
  '1.2.840.10045.4.3.4': algorithms.sha512,
};

export interface CertificateInfo {
  issuedBy: Record<string, string[]>;
  issuedTo: Record<string, string[]>;
  notBefore: Date;
  notAfter: Date;
  isSelfIssued: boolean;
  pem: string;
}

export interface SignatureCheck {
  /** The content is the one that was signed. */
  isContentUnchanged: boolean;
  /** The signature was made with the key of the certificate. */
  isSignatureValid: boolean;
  algorithm: string;
  /** When it was signed, according to the computer of the signer. */
  signingTime?: Date;
  /** From the certificate that signed to the last known issuer. */
  certificates: CertificateInfo[];
}

export interface TimestampCheck extends SignatureCheck {
  time: Date;
}

export interface CmsSignature {
  content?: Uint8Array;
  contentType: string;
  signature: Uint8Array;
  timestampToken?: Uint8Array;
  check: (content: Uint8Array) => Promise<SignatureCheck>;
}

const readOid = ({ content }: DerElement) => forge.asn1.derToOid(toBinaryString(content));

function readTime({ tag, content }: DerElement): Date {
  const text = toBinaryString(content);
  // A year of two digits is before 2050
  const full = tag === 0x17 ? `${Number(text.slice(0, 2)) < 50 ? '20' : '19'}${text}` : text;
  const [, year, month, day, hour, minute, second = '00', fraction = ''] =
    full.match(/^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)?(\.\d+)?Z$/) ?? [];
  return new Date(`${year}-${month}-${day}T${hour}:${minute}:${second}${fraction.slice(0, 4)}Z`);
}

function getHashAlgorithm(oid: string, known = hashAlgorithms): HashAlgorithm {
  const algorithm = known[oid];
  if (!algorithm) {
    throw new Error(`Unsupported algorithm ${oid}`);
  }
  return algorithm;
}

class Certificate {
  readonly serialNumber: Uint8Array;
  readonly issuer: Uint8Array;
  readonly subject: Uint8Array;
  readonly parsed: forge.pki.Certificate;

  constructor(readonly bytes: Uint8Array) {
    const [content] = readDerChildren(readDer(bytes));
    const fields = readDerChildren(content);
    const [serialNumber, , issuer, , subject] = fields[0].tag === 0xa0 ? fields.slice(1) : fields;
    this.serialNumber = serialNumber.content;
    this.issuer = issuer.bytes;
    this.subject = subject.bytes;
    this.parsed = forge.pki.certificateFromAsn1(forge.asn1.fromDer(toBinaryString(bytes)));
  }

  get isSelfIssued() {
    return areEqual(this.issuer, this.subject);
  }

  isIssuedBy(other: Certificate): boolean {
    try {
      return areEqual(this.issuer, other.subject) && other.parsed.verify(this.parsed);
    } catch {
      return false;
    }
  }

  toInfo(): CertificateInfo {
    const { issuer, subject, validity } = this.parsed;
    return {
      issuedBy: getNames(issuer.attributes),
      issuedTo: getNames(subject.attributes),
      notBefore: validity.notBefore,
      notAfter: validity.notAfter,
      isSelfIssued: this.isSelfIssued,
      pem: forge.pki.certificateToPem(this.parsed),
    };
  }
}

function getNames(attributes: forge.pki.CertificateField[]): Record<string, string[]> {
  const names: Record<string, string[]> = {};
  for (const { name, type, value, valueTagClass } of attributes) {
    // node-forge leaves the bytes of UTF-8 texts as they are
    const isUtf8 = Number(valueTagClass) === forge.asn1.Type.UTF8;
    (names[name ?? type ?? ''] ??= []).push(isUtf8 ? forge.util.decodeUtf8(String(value)) : String(value));
  }
  return names;
}

function parseCertificates(elements: DerElement[]): Certificate[] {
  return elements.flatMap(({ tag, bytes }) => {
    try {
      return tag === 0x30 ? [new Certificate(bytes)] : [];
    } catch {
      // The file can include others that are not needed for this signature
      return [];
    }
  });
}

function getChain(signer: Certificate, certificates: Certificate[]): Certificate[] {
  const chain = [signer];
  for (let last = signer; !last.isSelfIssued; ) {
    const issuer = certificates.find((candidate) => !chain.includes(candidate) && last.isIssuedBy(candidate));
    if (!issuer) {
      break;
    }
    chain.push(issuer);
    last = issuer;
  }
  return chain;
}

function readAttributes(element?: DerElement): Map<string, DerElement> {
  return new Map(
    (element ? readDerChildren(element) : []).map((attribute) => {
      const [type, values] = readDerChildren(attribute);
      return [readOid(type), readDerChildren(values)[0]];
    }),
  );
}

function readPssParameters(element?: DerElement) {
  const parameters = new Map(
    (element ? readDerChildren(element) : []).map((child) => [child.tag, readDer(child.content)]),
  );
  const readAlgorithm = (algorithm?: DerElement) =>
    algorithm ? getHashAlgorithm(readOid(readDerChildren(algorithm)[0])) : algorithms.sha1;

  const mask = parameters.get(0xa1);
  const hash = readAlgorithm(parameters.get(0xa0));
  const maskHash = readAlgorithm(mask && readDerChildren(mask)[1]);
  const saltLength = parameters.get(0xa2)?.content.reduce((total, byte) => total * 256 + byte, 0) ?? 20;
  return { hash, maskHash, saltLength };
}

/** Whether a signature was made with the key of a certificate. */
async function verifyWithKey(
  certificate: Certificate,
  algorithm: DerElement,
  digestOid: string,
  data: Uint8Array,
  signature: Uint8Array,
) {
  const [oidElement, parameters] = readDerChildren(algorithm);
  const oid = readOid(oidElement);
  const getDigest = async ({ hash }: HashAlgorithm) => forge.util.hexToBytes(await hash(data));
  const { publicKey } = certificate.parsed;
  const signatureText = toBinaryString(signature);

  if (oid.startsWith('1.2.840.10045.')) {
    const hash = oid in ecdsaAlgorithms ? ecdsaAlgorithms[oid] : getHashAlgorithm(digestOid);
    const key = publicKey as unknown as { verify: (digest: string, signature: string) => boolean };
    const digest = await getDigest(hash);
    return { name: `ECDSA, ${hash.name}`, verify: () => key.verify(digest, signatureText) };
  }

  const key = publicKey as forge.pki.rsa.PublicKey;
  if (oid === OID.rsaPss) {
    const { hash, maskHash, saltLength } = readPssParameters(parameters);
    const scheme = forge.pss.create({
      md: hash.forge.create(),
      mgf: forge.mgf.mgf1.create(maskHash.forge.create()),
      saltLength,
    });
    const digest = await getDigest(hash);
    return { name: `RSA-PSS, ${hash.name}`, verify: () => key.verify(digest, signatureText, scheme) };
  }
  if (oid.startsWith('1.2.840.113549.1.1.')) {
    const hash = getHashAlgorithm(digestOid);
    const digest = await getDigest(hash);
    return { name: `RSA, ${hash.name}`, verify: () => key.verify(digest, signatureText) };
  }
  throw new Error(`Unsupported algorithm ${oid}`);
}

export function parseCms(bytes: Uint8Array): CmsSignature {
  const [type, wrapper] = readDerChildren(readDer(bytes));
  if (readOid(type) !== OID.signedData) {
    throw new Error('Unsupported signature');
  }

  const fields = readDerChildren(readDer(wrapper.content));
  const [contentTypeElement, contentWrapper] = readDerChildren(fields[2]);
  const certificatesElement = fields.find(({ tag }) => tag === 0xa0);
  const certificates = parseCertificates(certificatesElement ? readDerChildren(certificatesElement) : []);

  const signerElement = readDerChildren(fields[fields.length - 1])[0];
  if (!signerElement) {
    throw new Error('Unsupported signature');
  }
  const signerFields = readDerChildren(signerElement);
  const signerId = signerFields[1];
  const digestOid = readOid(readDerChildren(signerFields[2])[0]);
  const signedAttributes = signerFields[3].tag === 0xa0 ? signerFields[3] : undefined;
  const [algorithm, signatureElement, unsignedAttributes] = signerFields.slice(signedAttributes ? 4 : 3);
  const signature = readOctetString(signatureElement);
  const attributes = readAttributes(signedAttributes);

  // A file often holds the certificates of several authorities: only the one named here is that of the signer
  const isSigner = (certificate: Certificate) => {
    if (signerId.tag === 0x30) {
      const [issuer, serialNumber] = readDerChildren(signerId);
      return areEqual(certificate.issuer, issuer.bytes) && areEqual(certificate.serialNumber, serialNumber.content);
    }
    const extension = certificate.parsed.getExtension('subjectKeyIdentifier') as
      | { subjectKeyIdentifier?: string }
      | undefined;
    return extension?.subjectKeyIdentifier === toHex(readOctetString(signerId));
  };

  return {
    contentType: readOid(contentTypeElement),
    content: contentWrapper && readOctetString(readDer(contentWrapper.content)),
    signature,
    timestampToken: readAttributes(unsignedAttributes).get(OID.timestampToken)?.bytes,
    async check(content) {
      const signer = certificates.find(isSigner);
      if (!signer) {
        throw new Error('The certificate of the signer is not in the file');
      }

      // The signature is usually not on the content, but on a list of facts that has the digest of the content
      const signedDigest = attributes.get(OID.messageDigest);
      const signedBytes = signedAttributes ? Uint8Array.from(signedAttributes.bytes) : content;
      if (signedAttributes) {
        signedBytes[0] = 0x31;
      }
      const { name, verify } = await verifyWithKey(signer, algorithm, digestOid, signedBytes, signature);
      const isValid = () => {
        try {
          return verify();
        } catch {
          return false;
        }
      };
      const isSignatureValid = isValid();
      const signingTime = attributes.get(OID.signingTime);

      return {
        isSignatureValid,
        isContentUnchanged: signedAttributes
          ? signedDigest !== undefined &&
            toHex(readOctetString(signedDigest)) === (await getHashAlgorithm(digestOid).hash(content))
          : isSignatureValid,
        algorithm: name,
        signingTime: signingTime && readTime(signingTime),
        certificates: getChain(signer, certificates).map((certificate) => certificate.toInfo()),
      };
    },
  };
}

/** Checks a proof, by an independent authority, that some data existed at a given time. */
export async function checkTimestamp(token: Uint8Array, data: Uint8Array): Promise<TimestampCheck> {
  const cms = parseCms(token);
  if (cms.contentType !== OID.timestampInfo || !cms.content) {
    throw new Error('Unsupported timestamp');
  }

  const [, , imprint, , time] = readDerChildren(readDer(cms.content));
  const [algorithm, digest] = readDerChildren(imprint);
  const { hash } = getHashAlgorithm(readOid(readDerChildren(algorithm)[0]));
  const check = await cms.check(cms.content);

  return {
    ...check,
    isSignatureValid: check.isSignatureValid && check.isContentUnchanged,
    isContentUnchanged: toHex(digest.content) === (await hash(data)),
    time: readTime(time),
  };
}
