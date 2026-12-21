import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const artifacts = join(root, '..', 'artifacts');
export const runId = (process.env.QA_DOWNLOAD_ID ??= randomUUID());
if (!/^[\w-]+$/.test(runId)) throw new Error('Некорректный QA_DOWNLOAD_ID');
export const downloads = join(artifacts, 'downloads', runId);
export const runDir = join(artifacts, 'wdio', runId);
export const failedFile = join(artifacts, 'wdio', 'failed.json');
