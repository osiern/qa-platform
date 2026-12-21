import { Key } from 'webdriverio';
import { expect, browser } from '@wdio/globals';
import Flow from '../../pages/Dispatch.js';
import { openFlow } from '../../shared/dispatch.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#43
// prio: Normal
// casegroup: Форма уведомлений и черновики
// team: Academy
// env: local

describe('Клавиатура и доступность Output', () => {
    openFlow();
    it('Поставить фокус на текст', async () => {
        await Flow.fields.message().click();
    });
    it('Перейти к приоритету', async () => {
        await browser.keys(Key.Tab);
    });
    check('Фокус на приоритете', async () => {
        await expect(Flow.fields.urgent()).toBeFocused();
    });
    it('Переключить пробелом', async () => {
        await browser.keys(Key.Space);
    });
    it('Перейти к запуску', async () => {
        await browser.keys(Key.Tab);
    });
    it('Запустить с клавиатуры', async () => {
        await browser.keys(Key.Enter);
    });
    auto('Дождаться результата', async () => {
        await Flow.waitForMaskToDisappear();
    });
    const card = Flow.getTaskCard('Email');
    for (const stage of ['Сохранить', 'Сбросить', 'Webhook', 'Template', 'Email']) {
        it('Перейти к ' + stage, async () => {
            await browser.keys(Key.Tab);
        });
    }

    check('Фокус на Output', async () => {
        await expect(card.output()).toBeFocused();
    });
    it('Раскрыть', async () => {
        await browser.keys(Key.Enter);
    });
    check('Кнопка раскрыта', async () => {
        await expect(card.output()).toHaveAttributeIncludes('aria-expanded', 'true');
    });
    check('Высокий приоритет', async () => {
        await expect(card.details()).toHaveTextIncludes('high');
    });
    check('Флажок сохранил состояние', async () => {
        await expect(Flow.fields.urgent()).toHavePropertyEqual('checked', true);
    });
});
