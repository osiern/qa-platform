import { expect } from '@wdio/globals';
import Flow from '../../pages/Dispatch.js';
import dispatch, { openFlow } from '../../shared/dispatch.js';
import { postPreview } from '../../shared/preview.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#41
// prio: Normal
// casegroup: Запросы, ответы и ошибки уведомлений
// team: Academy
// env: local

describe('Матрица ошибок API', () => {
    openFlow();
    const valid = { channel: 'Push', message: 'Заказ: {status}', event: 'ready', urgent: true };
    for (const [field, value] of Object.entries({
        channel: 'Fax',
        event: 'missing',
        message: '   ',
        urgent: 'false',
        extra: 1,
    })) {
        check('Отклонено поле ' + field, async () => {
            const response = await postPreview({ ...valid, [field]: value });
            const { detail } = await response.json();
            await expect([response.status, detail[0].loc]).toEqual([422, ['body', field]]);
        });
    }

    for (const message of ['Я'.repeat(81), '']) {
        check('API отвергает длину ' + message.length, async () => {
            await expect((await postPreview({ ...valid, message })).status).toBe(422);
        });
    }
    dispatch(valid);
    check('Рабочий запуск', async () => {
        await expect(Flow.notice).toHaveTextEqual('Готово');
    });
    check('Запрос не оставил лишних карточек', async () => {
        await expect(Flow.cards).toHaveElemArrayLengthEqual(3);
    });
});
