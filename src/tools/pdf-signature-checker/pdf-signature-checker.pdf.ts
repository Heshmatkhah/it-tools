import { concatBytes, fromBinaryString, toBinaryString } from './pdf-signature-checker.binary';

export interface PdfSignature {
  /** How the signature is written, such as ETSI.CAdES.detached. */
  format?: string;
  /** The signature itself. */
  contents: Uint8Array;
  signedData: Uint8Array;
  /** Position in the file where the signed part ends. */
  signedEnd: number;
  name?: string;
  reason?: string;
  location?: string;
  contactInfo?: string;
  date?: Date;
}

type PdfValue = { string: string } | { name: string } | { dictionary: Map<string, PdfValue> } | undefined;

const escapes: Record<string, string> = { n: '\n', r: '\r', t: '\t', b: '\b', f: '\f' };
const delimiters = '()<>[]{}/% \t\r\n\f\0';

/** Reads the values of a PDF object, as far as a signature needs it. */
class PdfReader {
  constructor(
    private readonly text: string,
    private position = 0,
  ) {}

  readValue(): PdfValue {
    this.skipSpaces();
    const character = this.text[this.position];

    if (this.text.startsWith('<<', this.position)) {
      return this.readDictionary();
    }
    if (character === '(') {
      return { string: this.readString() };
    }
    if (character === '<') {
      const end = this.text.indexOf('>', this.position);
      const hex = this.text.slice(this.position + 1, end === -1 ? undefined : end).replace(/[^0-9a-f]/gi, '');
      this.position = end === -1 ? this.text.length : end + 1;
      return { string: hex.replace(/..?/g, (pair) => String.fromCharCode(Number.parseInt(pair.padEnd(2, '0'), 16))) };
    }
    if (character === '/') {
      this.position++;
      return {
        name: this.readWord().replace(/#([0-9a-f]{2})/gi, (_, hex) => String.fromCharCode(Number.parseInt(hex, 16))),
      };
    }
    if (character === '[') {
      this.position++;
      for (this.skipSpaces(); this.position < this.text.length && this.text[this.position] !== ']'; this.skipSpaces()) {
        this.readValue();
      }
      this.position++;
      return undefined;
    }

    // Numbers, references and keywords are not needed
    if (this.readWord() === '') {
      this.position++;
    }
    return undefined;
  }

  private readDictionary(): PdfValue {
    const dictionary = new Map<string, PdfValue>();
    this.position += 2;

    let key: string | undefined;
    for (this.skipSpaces(); this.position < this.text.length; this.skipSpaces()) {
      if (this.text.startsWith('>>', this.position)) {
        this.position += 2;
        break;
      }
      const value = this.readValue();
      if (key === undefined) {
        // Anything else here is the rest of a reference, such as "0 R"
        key = value && 'name' in value ? value.name : undefined;
      } else {
        dictionary.set(key, value);
        key = undefined;
      }
    }
    return { dictionary };
  }

  private readString(): string {
    let result = '';
    let depth = 0;

    for (; this.position < this.text.length; this.position++) {
      const character = this.text[this.position];
      if (character === '\\') {
        const [sequence, octal] = this.text
          .slice(this.position + 1, this.position + 4)
          .match(/^([0-7]{1,3})|^\r\n|^[^]/) ?? [''];
        this.position += sequence.length;
        if (octal !== undefined) {
          result += String.fromCharCode(Number.parseInt(octal, 8) & 0xff);
        } else if (!/^[\r\n]/.test(sequence)) {
          result += escapes[sequence] ?? sequence;
        }
        continue;
      }
      if (character === '(' && depth++ === 0) {
        continue;
      }
      if (character === ')' && --depth === 0) {
        this.position++;
        break;
      }
      result += character;
    }
    return result;
  }

  private readWord(): string {
    const start = this.position;
    while (this.position < this.text.length && !delimiters.includes(this.text[this.position])) {
      this.position++;
    }
    return this.text.slice(start, this.position);
  }

  /** Skips spaces and comments. */
  private skipSpaces() {
    let isComment = false;
    for (; this.position < this.text.length; this.position++) {
      const character = this.text[this.position];
      if (character === '%') {
        isComment = true;
      } else if (character === '\r' || character === '\n') {
        isComment = false;
      } else if (!isComment && !' \t\f\0'.includes(character)) {
        break;
      }
    }
  }
}

/** Texts of a PDF are in UTF-16 or UTF-8 with a mark at the start, or in an encoding close to Latin-1. */
export function decodePdfText(text: string): string {
  const bytes = fromBinaryString(text);
  if (text.startsWith('\xFE\xFF')) {
    return new TextDecoder('utf-16be').decode(bytes);
  }
  if (text.startsWith('\xFF\xFE')) {
    return new TextDecoder('utf-16le').decode(bytes);
  }
  try {
    // Some programs write UTF-8 without the mark, and other encodings are hardly ever valid UTF-8 by chance
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder('windows-1252').decode(bytes);
  }
}

export function parsePdfDate(text: string): Date | undefined {
  const match = text.match(/^(?:D:)?(\d{4})(\d\d)?(\d\d)?(\d\d)?(\d\d)?(\d\d)?(?:Z|([+-])(\d\d)'?(\d\d)?)?/);
  if (!match) {
    return undefined;
  }

  const [, year, month = '01', day = '01', hour = '00', minute = '00', second = '00', sign, zoneHour, zoneMinute] =
    match;
  const date = new Date(
    `${year}-${month}-${day}T${hour}:${minute}:${second}${sign ? `${sign}${zoneHour}:${zoneMinute ?? '00'}` : 'Z'}`,
  );
  return Number.isNaN(date.getTime()) ? undefined : date;
}

/** Reads the object that holds a signature, from a position inside it. */
function readSignatureDictionary(file: string, position: number): Map<string, PdfValue> {
  const windowStart = Math.max(0, position - 0x10000);
  const starts = [...file.slice(windowStart, position).matchAll(/\d+\s+\d+\s+obj\b/g)];

  // The closest one is the right one, unless a text of the signature happens to look like the start of an object
  for (const { 0: start, index } of starts.reverse()) {
    const value = new PdfReader(file, windowStart + index + start.length).readValue();
    if (value && 'dictionary' in value && value.dictionary.has('ByteRange')) {
      return value.dictionary;
    }
  }
  return new Map();
}

/** Finds the signatures of a PDF, in the order they were added. */
export function findPdfSignatures(bytes: Uint8Array): PdfSignature[] {
  const file = toBinaryString(bytes);
  const isEncrypted = /\/Encrypt\s*(?:\d+\s+\d+\s+R|<<)/.test(file);
  const signatures = new Map<string, PdfSignature>();

  for (const match of file.matchAll(/\/ByteRange\s*\[\s*(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s*\]/g)) {
    const [start, startLength, end, endLength] = match.slice(1).map(Number);
    const gapStart = start + startLength;
    const gap = file.slice(gapStart, end);
    // An empty field has a range without a signature. What is left out of the signed data has to be the signature
    // and nothing else: anything more could be changed without notice.
    if (start !== 0 || end + endLength > bytes.length || !/^<[0-9a-f\s]+>$/i.test(gap)) {
      continue;
    }

    const dictionary = readSignatureDictionary(file, Math.min(match.index, gapStart));
    const getText = (key: string) => {
      const value = dictionary.get(key);
      return !isEncrypted && value && 'string' in value && value.string !== ''
        ? decodePdfText(value.string)
        : undefined;
    };
    const format = dictionary.get('SubFilter');

    signatures.set(match.slice(1).join(' '), {
      format: format && 'name' in format ? format.name : undefined,
      contents: Uint8Array.from(gap.replace(/[^0-9a-f]/gi, '').match(/../g) ?? [], (pair) => Number.parseInt(pair, 16)),
      signedData: concatBytes([bytes.subarray(0, gapStart), bytes.subarray(end, end + endLength)]),
      signedEnd: end + endLength,
      name: getText('Name'),
      reason: getText('Reason'),
      location: getText('Location'),
      contactInfo: getText('ContactInfo'),
      date: parsePdfDate(getText('M') ?? ''),
    });
  }

  return [...signatures.values()].sort((a, b) => a.signedEnd - b.signedEnd);
}
