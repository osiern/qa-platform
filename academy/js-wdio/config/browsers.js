import { downloads } from './paths.js';
import { headed } from './env.js';
export const chrome = {
    browserName: 'chrome',
    'wdio:enforceWebDriverClassic': true,
    'goog:chromeOptions': {
        prefs: { 'download.default_directory': downloads, 'download.prompt_for_download': false },
        args: [...(headed ? [] : ['--headless=new']), '--window-size=1280,900'],
    },
};
