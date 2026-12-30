import { describe, expect, it } from 'vitest';
import { decodePdfText, parsePdfDate } from './pdf-signature-checker.pdf';
import { checkPdfSignatures } from './pdf-signature-checker.service';

const { readFileSync } = globalThis.process.getBuiltinModule('node:fs');

// Made-up documents and people, signed with OpenSSL. The certificates of other authorities come along with the
// one of the signer, as many programs do.
const readFixture = (name: string) => new Uint8Array(readFileSync(new URL(`./fixtures/${name}.pdf`, import.meta.url)));

function replaceBytes(file: Uint8Array, search: string, replacement: string, from = 0) {
  const text = Array.from(file, (byte) => String.fromCharCode(byte)).join('');
  const index = text.indexOf(search, from);
  if (index === -1 || search.length !== replacement.length) {
    throw new Error(`cannot replace ${search}`);
  }
  const result = file.slice();
  result.set(
    Array.from(replacement, (character) => character.charCodeAt(0)),
    index,
  );
  return result;
}

const append = (file: Uint8Array, text: string) => new Uint8Array([...file, ...new TextEncoder().encode(text)]);
const getStatuses = async (file: Uint8Array) => (await checkPdfSignatures(file)).map(({ status }) => status);

describe('pdf-signature-checker', () => {
  it('reads persian names, reasons and places', async () => {
    const [signature, timestamp] = await checkPdfSignatures(readFixture('persian'));

    expect(signature).toMatchObject({
      type: 'signature',
      status: 'valid',
      reason: 'تأیید نهایی',
      location: 'تهران',
      name: 'آزمایش',
      algorithm: 'ECDSA, SHA-256',
      wasCertificateValid: true,
      timestamp: { isValid: true, authority: 'Test Timestamp Authority' },
    });
    expect(signature.certificates.map(({ issuedTo }) => issuedTo)).toEqual([
      {
        countryName: ['IR'],
        organizationName: ['شرکت نمونه'],
        organizationalUnitName: ['IT Department', 'واحد فناوری'],
        localityName: ['تهران'],
        commonName: ['آزمایش [Stamp]'],
      },
      { countryName: ['IR'], organizationName: ['Test'], commonName: ['ریشه آزمایشی'] },
    ]);

    expect(timestamp).toMatchObject({ type: 'timestamp', status: 'valid', addedBytes: 0 });
    expect(timestamp.certificates[0].issuedTo.commonName).toEqual(['Test Timestamp Authority']);
    expect(signature.date).toEqual(signature.timestamp?.time);
    expect(signature.addedBytes).toBeGreaterThan(0);
  });

  it.each([
    ['rsa', 'RSA, SHA-256'],
    ['rsa-pss', 'RSA-PSS, SHA-256'],
    ['sha1-digest', 'RSA, SHA-256'],
  ])('checks a signature of the kind %s', async (name, algorithm) => {
    const file = readFixture(name);
    const [signature, ...others] = await checkPdfSignatures(file);

    expect(others).toEqual([]);
    expect(signature).toMatchObject({ status: 'valid', algorithm, addedBytes: 0 });
    expect(signature.certificates[0].issuedTo.commonName).toEqual(['امضا کننده']);
    expect(await getStatuses(replaceBytes(file, '[0 0 200 100]', '[0 0 200 900]'))).toEqual(['changed']);
  });

  it('reads texts with parentheses and texts in UTF-8', async () => {
    const [signature] = await checkPdfSignatures(readFixture('rsa'));
    expect(signature).toMatchObject({ reason: 'I agree (fully) with 1 0 obj', contactInfo: 'تماس' });
  });

  describe('changes', () => {
    it('finds the signatures that a change breaks', async () => {
      const file = readFixture('persian');
      expect(await getStatuses(replaceBytes(file, '/Count 1', '/Count 2'))).toEqual(['changed', 'changed']);

      const [{ addedBytes }] = await checkPdfSignatures(file);
      const secondPart = file.length - addedBytes;
      expect(await getStatuses(replaceBytes(file, '/Type /Sig', '/Type /Sag', secondPart))).toEqual([
        'valid',
        'changed',
      ]);
    });

    it('tells how much was added after the signature', async () => {
      const [signature] = await checkPdfSignatures(append(readFixture('rsa'), '4 0 obj\n<< >>\nendobj\n'));
      expect(signature).toMatchObject({ status: 'valid', addedBytes: 21 });
    });

    it('rejects a signature that does not come from its certificate', async () => {
      // The end of the signature, right before the zeros that fill the space left for it
      const file = readFixture('rsa');
      const text = Array.from(file, (byte) => String.fromCharCode(byte)).join('');
      const last = text.match(/[1-9a-f]0*>/)?.index ?? 0;
      file[last - 40] = file[last - 40] === 0x31 ? 0x32 : 0x31;
      expect(await getStatuses(file)).toEqual(['invalid']);
    });

    it('does not accept a range that leaves out more than the signature', async () => {
      const file = readFixture('rsa');
      const text = Array.from(file, (byte) => String.fromCharCode(byte)).join('');
      const [, end] = text.match(/\/ByteRange \[0 \d+ (\d+)/) ?? [];
      const later = String(Number(end) + 4).padStart(end.length, '0');
      expect(await checkPdfSignatures(replaceBytes(file, `${end} `, `${later} `))).toEqual([]);
    });

    it('still shows the other signatures when one cannot be read', async () => {
      const file = readFixture('persian');
      const [first, second] = await checkPdfSignatures(replaceBytes(file, '<3082', '<0000'));
      expect(first).toMatchObject({ status: 'unknown', reason: 'تأیید نهایی', certificates: [] });
      expect(first.error).toBeTruthy();
      expect(second.status).toBe('changed');
    });
  });

  it('finds nothing in files without signatures', async () => {
    for (const text of ['', 'hello', '%PDF-1.7\n1 0 obj\n<< /ByteRange [0 0 0 0] /Contents <> >>\nendobj']) {
      expect(await checkPdfSignatures(new TextEncoder().encode(text))).toEqual([]);
    }
  });

  it('decodes the texts of a pdf', () => {
    expect(decodePdfText('\xFE\xFF\x06\x33')).toBe('س');
    expect(decodePdfText('\xFF\xFE\x33\x06')).toBe('س');
    expect(decodePdfText('\xEF\xBB\xBF\xD8\xB3')).toBe('س');
    expect(decodePdfText('Caf\xE9')).toBe('Café');
  });

  it('reads the dates of a pdf', () => {
    expect(parsePdfDate("D:20261115133945+03'30'")?.toISOString()).toBe('2026-11-15T10:09:45.000Z');
    expect(parsePdfDate("D:20261115133945-05'00")?.toISOString()).toBe('2026-11-15T18:39:45.000Z');
    expect(parsePdfDate('D:20261115133945Z')?.toISOString()).toBe('2026-11-15T13:39:45.000Z');
    expect(parsePdfDate('D:2026')?.toISOString()).toBe('2026-01-01T00:00:00.000Z');
    expect(parsePdfDate('yesterday')).toBeUndefined();
  });
});
