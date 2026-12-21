import { specs, suites } from './suites.js';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const file = (path) => fileURLToPath(new URL(path, import.meta.url));
// Launcher и worker получают один каталог. Другие прогоны используют собственный UUID.
process.env.QA_DOWNLOAD_ID ??= randomUUID();
export const downloads = file('../artifacts/downloads/' + process.env.QA_DOWNLOAD_ID);
export const config = {
    runner: 'local',
    cacheDir: file('../artifacts/webdriver'),
    specs,
    suites: { ...suites },
    maxInstances: 1,
    baseUrl: process.env.BASE_URL || 'http://127.0.0.1:8010',
    capabilities: [
        {
            browserName: 'chrome',
            'wdio:enforceWebDriverClassic': true,
            'goog:chromeOptions': {
                prefs: {
                    'download.default_directory': downloads,
                    'download.prompt_for_download': false,
                },
                args:
                    process.env.HEADED === '1'
                        ? ['--window-size=1280,900']
                        : ['--headless=new', '--window-size=1280,900'],
            },
        },
    ],
    framework: 'mocha',
    // bail: после первого упавшего шага остальные не выполняются, after с очисткой — да.
    mochaOpts: { timeout: 60000, bail: true },
    logLevel: 'error',
    waitforTimeout: 10000,
    reporters: ['spec', ['allure', { outputDir: file('../artifacts/allure-results/js') }]],
    beforeSession() {
        // Как в рабочем проекте: pre, check и auto — алиасы it.
        // pre — подготовка, it — действие пользователя, check — одна проверка,
        // auto — техническое ожидание. Каждый вызов регистрирует отдельный шаг Mocha.
        for (const alias of ['pre', 'check', 'auto']) {
            globalThis[alias] = (...args) => globalThis.it(...args);
        }
    },
    async before() {
        const { installExtensions } = await import('./core/extensions.js');
        installExtensions();
    },
    beforeCommand: async function () {
        const delay = Number(process.env.SLOW_MO || 0);
        if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
    },
};
