import { expect, browser } from '@wdio/globals';
import moment from 'moment-timezone';
import Flow from '../../pages/Dispatch.js';
import { openFlow, runFlow, configure } from '../../shared/dispatch.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#26
// prio: Normal
// casegroup: Этапы и журнал уведомлений
// team: Academy
// env: local

describe('Object.values и время этапов', () => {
    openFlow();
    check('Вкладка редактора', async () => {
        await expect(browser).toHaveUrlMatch(/\/static\/dispatch\.html$/);
    });

    const cards = { hook: 'Webhook', template: 'Template', channel: 'Push' };
    const config = {
        channel: cards.channel,
        event: 'ready',
        urgent: true,
        message: 'Заказ: {status}',
    };
    let start, end;

    check('Выбран Email', async () => {
        await expect(Flow.fields.email()).toBeSelected();
    });
    check('Заказ оплачен', async () => {
        await expect(Flow.fields.event()).toHaveValueEqual('paid');
    });
    check('Обычная доставка', async () => {
        await expect(Flow.fields.urgent()).not.toBeSelected();
    });
    check('История пуста', async () => {
        await expect(Flow.cards).toHaveElemArrayLengthEqual(0);
    });
    configure(config);

    check('Выбран Push', async () => {
        await expect(Flow.fields.push()).toBeSelected();
    });
    check('Выбрана выдача', async () => {
        await expect(Flow.fields.event()).toHaveValueEqual(config.event);
    });
    check('Текст сохранён', async () => {
        await expect(Flow.fields.message()).toHaveValueEqual(config.message);
    });
    check('Приоритет включён', async () => {
        await expect(Flow.fields.urgent()).toBeSelected();
    });

    auto('Запомнить начало', () => {
        start = Date.now();
    });
    runFlow();
    auto('Запомнить конец', () => {
        end = Date.now();
    });
    check('Три этапа', async () => {
        await expect(Flow.cards).toHaveElemArrayLengthEqual(3);
    });
    Object.values(cards).forEach((name) => {
        check('Завершён этап ' + name, async () => {
            await expect(Flow.getTaskCard(name).status()).toHaveTextEqual('Completed', {
                wait: true,
            });
        });
    });
    Object.values(cards).forEach((name) => {
        check('Время этапа ' + name + ' попадает в интервал запуска', async () => {
            const date = await Flow.getTaskCard(name).dateTime().getText();
            const utc = moment.tz(date, moment.ISO_8601, true, 'UTC');
            const diff = Flow.getTimeDiff({
                date: utc.toISOString(),
                now: end,
                measurement: 'milliseconds',
            });
            await expect(diff >= -2000 && diff <= end - start + 2000).toBe(true);
        });
    });
    const channel = Flow.getTaskCard(cards.channel);
    it('Раскрыть Output', async () => {
        await channel.output().click();
    });
    check('Код и приоритет в нужной карточке', async () => {
        const node = await channel.card();
        await expect(node.divText$('status_code:200 · high', '*')).toHaveElemVisible();
    });
});
