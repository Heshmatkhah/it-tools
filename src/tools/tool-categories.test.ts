import { describe, expect, it } from 'vitest';
import { getCategoryKey, getCurrentCategory, getFormerCategory } from './tool-categories';

describe('tool categories', () => {
  it('makes the key of the translated name', () => {
    expect(getCategoryKey('Web')).toBe('web');
    expect(getCategoryKey('Encryption & hashing')).toBe('encryption-hashing');
  });

  it('knows where a tool was before', () => {
    expect(getFormerCategory({ category: 'Encryption & hashing' })).toBe('Crypto');
    expect(getFormerCategory({ category: 'Encryption & hashing', formerCategory: 'Network' })).toBe('Network');
    expect(getFormerCategory({ category: 'JSON' })).toBeUndefined();
  });

  it('finds the current name of a renamed group', () => {
    expect(getCurrentCategory('Crypto')).toBe('Encryption & hashing');
    expect(getCurrentCategory('Links')).toBe('Links');
  });
});
