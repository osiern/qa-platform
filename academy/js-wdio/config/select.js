import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, relative, resolve, basename } from 'node:path';
import { root, failedFile } from './paths.js';
import { specs } from '../suites.js';

function git(...args) {
    return execFileSync('git', args, { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
}
async function impacted(base) {
    const { default: ts } = await import('typescript');
    const repo = git('rev-parse', '--show-toplevel')[0].trim();
    const rev = git('rev-parse', '--verify', '--end-of-options', base + '^{commit}')[0].trim();
    const changed = new Set(
        [
            ...git('diff', '--no-renames', '--name-only', '-z', rev, '--'),
            ...git('ls-files', '--others', '--exclude-standard', '--full-name', '-z', ':/'),
        ].map((p) => resolve(repo, p)),
    );
    const owners = new Map();
    const imports = new Map();
    function visit(file, spec) {
        if (!owners.has(file)) owners.set(file, new Set());
        if (owners.get(file).has(spec)) return;
        owners.get(file).add(spec);
        if (!imports.has(file)) {
            const info = ts.preProcessFile(readFileSync(file, 'utf8'), true, true);
            imports.set(
                file,
                info.importedFiles
                    .filter(({ fileName }) => fileName.startsWith('.'))
                    .map(({ fileName }) => resolve(dirname(file), fileName)),
            );
        }
        for (const dep of imports.get(file)) visit(dep, spec);
    }
    for (const spec of specs) visit(spec, spec);
    const affected = new Set();
    for (const file of changed) {
        if (file.endsWith('.md')) continue;
        if (
            !owners.has(file) ||
            /^(config|wdio)\//.test(relative(root, file)) ||
            file === resolve(root, 'core/extensions.js')
        )
            return specs;
        for (const spec of owners.get(file)) affected.add(spec);
    }
    return specs.filter((file) => affected.has(file));
}

export async function selectSpecs() {
    const { QA_DIFF, QA_FAILED, QA_PRIO, QA_TAG, QA_ENV } = process.env;
    let selected = QA_DIFF ? await impacted(QA_DIFF) : specs;
    if (QA_FAILED === '1') {
        if (!existsSync(failedFile)) throw new Error('Ещё нет результатов WDIO');
        const failed = new Set(JSON.parse(readFileSync(failedFile, 'utf8')));
        selected = selected.filter((file) => failed.has(relative(root, file)));
    }
    const matches = (filter, values) =>
        !filter || filter.split(',').some((v) => values.includes(v.trim()));
    return selected.filter((file) => {
        const text = readFileSync(file, 'utf8');
        const field = (key) => text.match(new RegExp('^// ' + key + ': (.+)$', 'm'))?.[1].trim();
        const tags = [basename(dirname(file)), ...(field('tags') || '').split(/[, ]+/)];
        return (
            matches(QA_PRIO, [field('prio')]) &&
            matches(QA_ENV, [field('env')]) &&
            matches(QA_TAG, tags)
        );
    });
}
