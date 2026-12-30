import { sha1 } from 'hash-wasm';
import { toHex } from './pdf-signature-checker.binary';
import { type CertificateInfo, type SignatureCheck, checkTimestamp, parseCms } from './pdf-signature-checker.cms';
import { type PdfSignature, findPdfSignatures } from './pdf-signature-checker.pdf';

export interface PdfSignatureReport extends Pick<PdfSignature, 'name' | 'reason' | 'location' | 'contactInfo'> {
  type: 'signature' | 'timestamp';
  /**
   * - `valid`: the signed content is unchanged, and the signature matches its certificate
   * - `changed`: the content is not the one that was signed
   * - `invalid`: the signature was not made with its certificate
   * - `unknown`: it could not be checked, see `error`
   */
  status: 'valid' | 'changed' | 'invalid' | 'unknown';
  error?: string;
  /** Number of bytes added to the file after this signature. */
  addedBytes: number;
  /** The date given by the timestamp, or else by the signer. */
  date?: Date;
  timestamp?: { isValid: boolean; time?: Date; authority?: string };
  /** Whether the certificate of the signer was in its validity period on that date. */
  wasCertificateValid?: boolean;
  algorithm?: string;
  certificates: CertificateInfo[];
}

const getStatus = ({ isContentUnchanged, isSignatureValid }: SignatureCheck) => {
  if (!isContentUnchanged) {
    return 'changed';
  }
  return isSignatureValid ? 'valid' : 'invalid';
};

async function checkEmbeddedTimestamp(token: Uint8Array | undefined, signature: Uint8Array) {
  if (!token) {
    return undefined;
  }
  try {
    const check = await checkTimestamp(token, signature);
    return {
      isValid: getStatus(check) === 'valid',
      time: check.time,
      authority: check.certificates[0].issuedTo.commonName?.[0],
    };
  } catch {
    return { isValid: false };
  }
}

async function checkSignature({ contents, format, signedData, date }: PdfSignature) {
  if (format === 'ETSI.RFC3161') {
    const check = await checkTimestamp(contents, signedData);
    return { check, date: check.time, timestamp: undefined };
  }

  const cms = parseCms(contents);
  const timestamp = await checkEmbeddedTimestamp(cms.timestampToken, cms.signature);
  const dates = (check: SignatureCheck) => (timestamp?.isValid ? timestamp.time : (check.signingTime ?? date));

  // In this old format, what is signed is a digest of the file instead of the file
  if (format === 'adbe.pkcs7.sha1' && cms.content) {
    const check = await cms.check(cms.content);
    check.isContentUnchanged &&= toHex(cms.content) === (await sha1(signedData));
    return { check, date: dates(check), timestamp };
  }

  const check = await cms.check(signedData);
  return { check, date: dates(check), timestamp };
}

export async function checkPdfSignatures(file: Uint8Array): Promise<PdfSignatureReport[]> {
  return Promise.all(
    findPdfSignatures(file).map(async (signature): Promise<PdfSignatureReport> => {
      const { name, reason, location, contactInfo } = signature;
      const common = {
        type: signature.format === 'ETSI.RFC3161' ? ('timestamp' as const) : ('signature' as const),
        addedBytes: file.length - signature.signedEnd,
        name,
        reason,
        location,
        contactInfo,
      };

      try {
        const { check, date, timestamp } = await checkSignature(signature);
        const [certificate] = check.certificates;
        return {
          ...common,
          status: getStatus(check),
          date,
          timestamp,
          wasCertificateValid: date && certificate.notBefore <= date && date <= certificate.notAfter,
          algorithm: check.algorithm,
          certificates: check.certificates,
        };
      } catch (error) {
        // One signature that cannot be read must not hide the others
        return {
          ...common,
          status: 'unknown',
          error: error instanceof Error ? error.message : String(error),
          date: signature.date,
          certificates: [],
        };
      }
    }),
  );
}
