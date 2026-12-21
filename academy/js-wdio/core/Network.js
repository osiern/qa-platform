import { browser } from '@wdio/globals';

// Только fetch выбранного пути в текущей вкладке. Перезагрузка удаляет перехват.
export default class Network {
    constructor(path) {
        this.path = path;
    }
    captureConsole() {
        return browser.execute(() => {
            const original = console.error;
            window.practiceErrors = [];
            console.error = (...args) => {
                window.practiceErrors.push('console.error');
                original.apply(console, args);
            };
            window.addEventListener('error', () => window.practiceErrors.push('error'));
            window.addEventListener('unhandledrejection', () =>
                window.practiceErrors.push('unhandledrejection'),
            );
        });
    }
    checkConsole() {
        return browser.execute(() => window.practiceErrors);
    }
    captureRequests() {
        return browser.execute((path) => {
            if (window.previewTrace) throw new Error('Запись уже включена');
            const original = window.fetch;
            window.previewTrace = { requests: [], pending: 0, failNext: false };
            window.fetch = async function (url, init) {
                if (new URL(url, location.href).pathname !== path)
                    return original.call(window, url, init);
                const trace = window.previewTrace;
                const request = { method: init.method, body: JSON.parse(init.body) };
                trace.requests.push(request);
                trace.pending++;
                try {
                    let response;
                    if (trace.failNext) {
                        trace.failNext = false;
                        response = new Response(null, { status: 503 });
                    } else response = await original.call(window, url, init);
                    request.status = response.status;
                    return response;
                } finally {
                    trace.pending--;
                }
            };
        }, this.path);
    }
    mockError() {
        return browser.execute(() => {
            window.previewTrace.failNext = true;
        });
    }
    requests() {
        return browser.execute(() => window.previewTrace.requests);
    }
    async getCapturedRequest() {
        return (await this.requests()).at(-1);
    }
    waitForNetworkIdle(minRequests = 1) {
        return browser.waitUntil(() =>
            browser.execute(
                (min) =>
                    window.previewTrace.requests.length >= min && window.previewTrace.pending === 0,
                minRequests,
            ),
        );
    }
}
