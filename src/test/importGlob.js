import { readdirSync } from 'node:fs';
import { posix, resolve } from 'node:path';

// Stands in for Vite's import.meta.glob in tests. Lists the files that are really in the folder, each with its name
// as its address, so a wrong file name in the data makes a test fail.
export const importGlob = (testedFolder) => (pattern) => {
  const folder = posix.dirname(pattern);
  return Object.fromEntries(readdirSync(resolve(testedFolder, folder)).map((name) => [`${folder}/${name}`, name]));
};
