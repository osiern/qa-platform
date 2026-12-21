import { PNG } from 'pngjs';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { artifacts, runId, root } from '../config/paths.js';
const dir = join(artifacts, 'visual', runId);
export async function compareBaseline(image) {
    const mode = process.env.QA_VISUAL;
    if (!mode) return;
    const baseline = join(root, 'baselines', 'editor.png');
    if (mode === 'record') {
        await mkdir(join(root, 'baselines'), { recursive: true });
        await writeFile(baseline, Buffer.from(image, 'base64'), { flag: 'wx' });
        return;
    }
    if (mode !== 'compare') throw new Error('QA_VISUAL должен быть record или compare');
    const changed = await difference(await readFile(baseline, 'base64'), image, 'baseline');
    if (changed) throw new Error('Число изменившихся пикселей: ' + changed);
}
// Сравниваем пиксели, исключая различия сжатия и метаданных PNG.
export async function difference(original, actual, stage) {
    const before = PNG.sync.read(Buffer.from(original, 'base64'));
    const after = PNG.sync.read(Buffer.from(actual, 'base64'));
    if (before.width !== after.width || before.height !== after.height) {
        await mkdir(dir, { recursive: true });
        await writeFile(join(dir, stage + '-before.png'), PNG.sync.write(before));
        await writeFile(join(dir, stage + '-after.png'), PNG.sync.write(after));
        throw new Error('Изменилась геометрия формы');
    }
    const diff = new PNG({ width: before.width, height: before.height });
    let count = 0;
    for (let i = 0; i < before.data.length; i += 4) {
        if (before.data.readUInt32BE(i) !== after.data.readUInt32BE(i)) {
            diff.data.writeUInt32BE(0xff2855ff, i);
            count++;
        }
    }
    await mkdir(dir, { recursive: true });
    for (const [suffix, image] of Object.entries({ before, after, diff })) {
        await writeFile(join(dir, stage + '-' + suffix + '.png'), PNG.sync.write(image));
    }
    return count;
}
