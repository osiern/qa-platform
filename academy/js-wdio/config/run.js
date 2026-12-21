import { spawnSync } from 'node:child_process';
import { join, relative } from 'node:path';
import { root } from './paths.js';
import { selectSpecs } from './select.js';

if (process.argv.includes('--failed')) process.env.QA_FAILED = '1';
if (process.argv.includes('--diff')) process.env.QA_DIFF ||= 'HEAD';
const files = await selectSpecs();
for (const file of files) console.log(relative(root, file));
if (!files.length) console.log('Подходящих сценариев нет');
else if (!process.argv.includes('--list')) {
    const result = spawnSync(
        process.execPath,
        [
            join(root, '../node_modules/@wdio/cli/bin/wdio.js'),
            'run',
            join(root, 'wdio.conf.js'),
            ...files.flatMap((file) => ['--spec', file]),
        ],
        { stdio: 'inherit' },
    );
    if (result.error) throw result.error;
    process.exitCode = result.status ?? 1;
}
