import { expect } from '@wdio/globals';
import Flow from '../../pages/Dispatch.js';
import dispatch, { openFlow, runFlow } from '../../shared/dispatch.js';
import Network from '../../core/Network.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#39
// prio: Normal
// casegroup: Запросы, ответы и ошибки уведомлений
// team: Academy
// env: local

describe('Однократный mockError и повтор', () => {
    openFlow();
    const net = new Network(Flow.path);
    auto('Включить запись запросов', async () => {
        await net.captureRequests();
    });

    auto('Вернуть 503 один раз', async () => {
        await net.mockError();
    });
    dispatch({ message: 'Повтор' });
    check('Видна ошибка', async () => {
        await expect(Flow.notice).toHaveTextIncludes('Ошибка запуска');
    });
    check('Нет записи', async () => {
        await expect(Flow.rows).toHaveElemArrayLengthEqual(0);
    });
    check('Повтор доступен', async () => {
        await expect(Flow.run).toHaveElemClickable();
    });
    runFlow();
    auto('Дождаться завершения обеих попыток', async () => {
        await net.waitForNetworkIdle(2);
    });
    check('Коды попыток', async () => {
        await expect((await net.requests()).map((r) => r.status)).toEqual([503, 200]);
    });
    check('Тот же запрос', async () => {
        await expect((await net.getCapturedRequest()).body).toEqual((await net.requests())[0].body);
    });
    check('Один успех', async () => {
        await expect(Flow.rows).toHaveElemArrayLengthEqual(1);
    });
    auto('Подменить следующий ответ', async () => {
        await net.mockError();
    });
    dispatch({ channel: 'Push' });
    check('Видна ошибка', async () => {
        await expect(Flow.notice).toHaveTextIncludes('Ошибка запуска');
    });
    check('Была ровно одна попытка Push после повтора Email', async () => {
        await expect(
            (await net.requests()).map(({ body, status }) => [body.channel, status]),
        ).toEqual([
            ['Email', 503],
            ['Email', 200],
            ['Push', 503],
        ]);
    });
    check('Нет старого результата', async () => {
        await expect(Flow.cards).toHaveElemArrayLengthEqual(0);
    });
    check('Сохранена только первая запись', async () => {
        await expect(await Flow.getColumnCellsTextByName('Канал')).toEqual(['Email']);
    });
});
