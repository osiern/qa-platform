import { join } from 'node:path';
import { specs, suites } from './suites.js';
import { baseURL, workers } from './config/env.js';
import { artifacts } from './config/paths.js';
import { chrome } from './config/browsers.js';
import * as hooks from './wdio/hooks/index.js';

export const config = {
    runner: 'local',
    cacheDir: join(artifacts, 'webdriver'),
    specs,
    suites: { ...suites },
    maxInstances: workers,
    baseUrl: baseURL,
    capabilities: [chrome],
    framework: 'mocha',
    mochaOpts: { timeout: 60000, bail: true },
    logLevel: 'error',
    waitforTimeout: 10000,
    reporters: ['spec', ['allure', { outputDir: join(artifacts, 'allure-results/js') }]],
    ...hooks,
};
