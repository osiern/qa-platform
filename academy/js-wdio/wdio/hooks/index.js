import { mkdir, writeFile, rename } from 'node:fs/promises';
import { relative, join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { root, runDir, failedFile } from '../../config/paths.js';
import { slowMo } from '../../config/env.js';

const failed = new Set();

export function beforeSession() {
    for (const alias of ['pre', 'check', 'auto'])
        globalThis[alias] = (...args) => globalThis.it(...args);
}

export async function before() {
    const { installExtensions } = await import('../../core/extensions.js');
    installExtensions();
}

export async function beforeCommand() {
    if (slowMo) await new Promise((resolve) => setTimeout(resolve, slowMo));
}

export async function afterTest(test, context, { error }) {
    if (!error) return;
    try {
        const { browser } = await import('@wdio/globals');
        const { addAttachment } = await import('@wdio/allure-reporter');
        const dir = join(runDir, randomUUID());
        await mkdir(dir, { recursive: true });
        const details = { step: test.title, stack: error.stack };
        try {
            const url = new URL(await browser.getUrl());
            details.url = url.origin + url.pathname;
            details.events = await browser.execute(() => ({
                errors: window.practiceErrors,
                requests: window.previewTrace?.requests.map(({ method, status }) => ({
                    method,
                    status,
                })),
            }));
        } catch {
            details.unavailable = true;
        }
        const json = JSON.stringify(details, null, 2);
        await writeFile(join(dir, 'failure.json'), json);
        addAttachment('Ошибка шага', json, 'application/json');
        const png = Buffer.from(await browser.takeScreenshot(), 'base64');
        await writeFile(join(dir, 'screen.png'), png);
        addAttachment('Экран', png, 'image/png');
    } catch (err) {
        console.warn('Не удалось сохранить всю диагностику', err.name);
    }
}

export function onWorkerEnd(cid, exitCode, files) {
    for (const file of files.flat()) {
        const name = relative(root, file);
        if (exitCode) failed.add(name);
        else failed.delete(name);
    }
}

export async function onComplete() {
    await mkdir(runDir, { recursive: true });
    const result = JSON.stringify([...failed].sort(), null, 2);
    await writeFile(join(runDir, 'failed.json'), result);
    const tmp = join(runDir, 'latest.tmp');
    await writeFile(tmp, result);
    await rename(tmp, failedFile);
}
