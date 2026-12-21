import { PNG } from 'pngjs';
import { mkdir, writeFile } from 'node:fs/promises';
const dir = new URL('../../artifacts/visual/', import.meta.url);
// Сравниваем пиксели, исключая различия сжатия и метаданных PNG.
export async function difference(original, actual, stage) {
    const before = PNG.sync.read(Buffer.from(original, 'base64'));
    const after = PNG.sync.read(Buffer.from(actual, 'base64'));
    if (before.width !== after.width || before.height !== after.height)
        throw new Error('Изменилась геометрия формы');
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
        await writeFile(new URL(stage + '-' + suffix + '.png', dir), PNG.sync.write(image));
    }
    return count;
}
