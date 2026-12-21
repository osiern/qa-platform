import { expect } from '@wdio/globals';
import Flow from '../../pages/Dispatch.js';
import dispatch, { openFlow } from '../../shared/dispatch.js';
import { postPreview } from '../../shared/preview.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#42
// prio: Normal
// casegroup: Запросы, ответы и ошибки уведомлений
// team: Academy
// env: local

describe('Сверка ответа API и интерфейса', () => {
    openFlow();
    const valid = { channel: 'Push', message: 'Заказ: {status}', event: 'ready', urgent: true };
    let stages;
    auto('Получить образец ответа', async () => {
        const response = await postPreview(valid);
        if (!response.ok) throw new Error('HTTP ' + response.status);
        stages = await response.json();
    });
    const names = ['Webhook', 'Template', 'Push'];
    check('Порядок API', async () => {
        await expect(stages.map((stage) => stage.name)).toEqual(names);
    });
    check('Выход последнего этапа содержит результат подстановки', async () => {
        await expect(stages.at(-1)).toHaveProperty(
            'output',
            'status_code:200 · high · Заказ: Готов к выдаче',
        );
    });
    dispatch(valid);
    check('Порядок UI', async () => {
        await expect(await Flow.getElementsText(Flow.headings)).toEqual(names);
    });
    names.forEach((name, index) => {
        const card = Flow.getTaskCard(name);
        it('Раскрыть ' + name, async () => {
            await card.output().click();
        });
        check('Совпадение ' + name, async () => {
            await expect(card.details()).toHaveTextEqual(stages[index].output);
        });
    });
    check('Поле времени есть у каждого этапа', async () => {
        await expect(
            stages.every(
                (item) => Object.hasOwn(item, 'time') && Number.isFinite(Date.parse(item.time)),
            ),
        ).toBeTruthy();
    });
});
