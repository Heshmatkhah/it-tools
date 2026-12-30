/** One character per byte, which is what node-forge works with. */
export function toBinaryString(bytes: Uint8Array): string {
  const chunks: string[] = [];
  for (let i = 0; i < bytes.length; i += 0x8000) {
    chunks.push(String.fromCharCode(...bytes.subarray(i, i + 0x8000)));
  }
  return chunks.join('');
}

export function fromBinaryString(text: string): Uint8Array {
  return Uint8Array.from(text, (character) => character.charCodeAt(0));
}

export function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function areEqual(a: Uint8Array, b: Uint8Array): boolean {
  return a.length === b.length && a.every((byte, index) => byte === b[index]);
}

/** An element of the binary format of certificates and signatures, with its exact bytes. */
export interface DerElement {
  tag: number;
  /** The whole element. */
  bytes: Uint8Array;
  content: Uint8Array;
}

export function readDer(bytes: Uint8Array): DerElement {
  const tag = bytes[0];
  let contentStart = 2;
  let length = bytes[1];
  if (length === undefined || (tag & 0x1f) === 0x1f) {
    throw new Error('Invalid signature data');
  }

  // The end of this one is marked by an empty element, instead of being known in advance
  if (length === 0x80) {
    let end = contentStart;
    while (bytes[end] !== 0 || bytes[end + 1] !== 0) {
      end += readDer(bytes.subarray(end)).bytes.length;
    }
    return { tag, bytes: bytes.subarray(0, end + 2), content: bytes.subarray(contentStart, end) };
  }

  if (length > 0x80) {
    contentStart += length & 0x7f;
    length = bytes.subarray(2, contentStart).reduce((total, byte) => total * 256 + byte, 0);
  }
  const end = contentStart + length;
  if (end > bytes.length) {
    throw new Error('Invalid signature data');
  }
  return { tag, bytes: bytes.subarray(0, end), content: bytes.subarray(contentStart, end) };
}

export function readDerChildren({ content }: DerElement): DerElement[] {
  const children: DerElement[] = [];
  for (let position = 0; position < content.length; ) {
    const child = readDer(content.subarray(position));
    children.push(child);
    position += child.bytes.length;
  }
  return children;
}

/** The bytes of an OCTET STRING, which can be cut in parts. */
export function readOctetString(element: DerElement): Uint8Array {
  if ((element.tag & 0x20) === 0) {
    return element.content;
  }
  return concatBytes(readDerChildren(element).map(readOctetString));
}

export function concatBytes(parts: Uint8Array[]): Uint8Array {
  const result = new Uint8Array(parts.reduce((total, part) => total + part.length, 0));
  let position = 0;
  for (const part of parts) {
    result.set(part, position);
    position += part.length;
  }
  return result;
}
