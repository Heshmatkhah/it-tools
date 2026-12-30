import type { Tool } from './tools.types';

/** Groups that were renamed, with their former names: these still work in searches and in the files of a deployment */
const formerNames: Record<string, string> = {
  Calculators: 'Measurement',
  'Cheat sheets': 'Cheatsheets',
  'Date & time': 'Datetime',
  'Digital forensics': 'Forensic',
  'Docker & Kubernetes': 'Docker',
  'Encryption & hashing': 'Crypto',
  'Format & encoding converters': 'Converters',
  'Images & video': 'Images',
  'Industrial automation': 'Automation',
  'QR & barcodes': 'Barcodes',
  'Random pickers': 'Gaming',
  'Unit converters': 'Physics',
  'Validators & lookup': 'Data',
};

/** Key of the name of a group in `tools.categories` of the language files */
export function getCategoryKey(category: string) {
  return category.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

/** The group a tool was in before the menu was reorganized, if it was another one */
export function getFormerCategory({ category, formerCategory }: Pick<Tool, 'category' | 'formerCategory'>) {
  return formerCategory ?? formerNames[category];
}

/** The current name of a group, for external tools that still use a former one */
export function getCurrentCategory(category: string) {
  return Object.keys(formerNames).find((name) => formerNames[name] === category) ?? category;
}
