import { expect } from '@wdio/globals';
import Flow from '../../pages/Dispatch.js';
import dispatch, { openFlow } from '../../shared/dispatch.js';
import Network from '../../core/Network.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#37
// prio: Normal
// casegroup: Запросы, ответы и ошибки уведомлений
// team: Academy
// env: local

describe('Контракт исходящего POST', () => {
    openFlow();
    const net = new Network(Flow.path);
    auto('Включить запись запросов', async () => {
        await net.captureRequests();
        await net.captureConsole();
    });

    const data = { channel: 'Push', message: '  Получено  ', event: 'ready', urgent: false };
    dispatch(data);
    auto('Дождаться завершения запроса', async () => {
        await net.waitForNetworkIdle();
    });
    check('Один POST со всеми полями', async () => {
        await expect(await net.requests()).toEqual([
            { method: 'POST', body: { ...data, message: 'Получено' }, status: 200 },
        ]);
    });
    check('При записи не было ошибок страницы', async () => {
        await expect(await net.checkConsole()).toEqual([]);
    });
});
