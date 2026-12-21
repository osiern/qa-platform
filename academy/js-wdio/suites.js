import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { basename, dirname } from 'node:path';

// Один каталог — один набор WDIO. Черновики без номера запускаются только по --spec.
const root = new URL('./tests/', import.meta.url);
export const specPaths = readdirSync(root, { recursive: true })
    .filter((path) => /^\d{2}-.+\.spec\.js$/.test(basename(path)))
    .sort((a, b) => basename(a).localeCompare(basename(b)));
export const specs = specPaths.map((path) => fileURLToPath(new URL(path, root)));
export const suites = Object.groupBy(specs, (path) => basename(dirname(path)));
