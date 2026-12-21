import { expect, browser } from '@wdio/globals';
import Flow from '../../pages/Dispatch.js';
import { openFlow, configure } from '../../shared/dispatch.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#34
// prio: Normal
// casegroup: Форма уведомлений и черновики
// team: Academy
// env: local

describe('Черновик после обновления', () => {
    openFlow();
    const data = { channel: 'Push', event: 'ready', message: 'Сохранено', urgent: true };
    configure(data);
    it('Сохранить', async () => {
        await Flow.save.click();
    });
    check('Верный JSON', async () => {
        await expect(JSON.parse(await Flow.getLocalStorageItem(Flow.draftKey))).toEqual(data);
    });
    configure({ message: 'Не сохранено' });
    it('Обновить', async () => {
        await browser.refresh();
    });
    check('Сохранённый текст', async () => {
        await expect(Flow.fields.message()).toHaveValueEqual(data.message);
    });
    check('Выбор Push', async () => {
        await expect(Flow.fields.push()).toBeSelected();
    });
    check('Событие', async () => {
        await expect(Flow.fields.event()).toHaveValueEqual(data.event);
    });
    check('Приоритет', async () => {
        await expect(Flow.fields.urgent()).toBeSelected();
    });
    check('Пустой журнал', async () => {
        await expect(Flow.rows).toHaveElemArrayLengthEqual(0);
    });

    const key = 'practice-marker';
    after(async () => {
        await Flow.removeLocalStorageItem(key);
    });
    auto('Поставить маркер', async () => {
        await Flow.setLocalStorageItem(key, 'keep');
    });
    configure({ message: 'Черновик' });
    it('Сохранить', async () => {
        await Flow.save.click();
    });
    check('Запись создана', async () => {
        await expect(await Flow.getLocalStorageItem(Flow.draftKey)).toContain('Черновик');
    });
    it('Сбросить', async () => {
        await Flow.reset.click();
    });
    it('Обновить', async () => {
        await browser.refresh();
    });
    check('Ключ удалён', async () => {
        await expect(await Flow.getLocalStorageItem(Flow.draftKey)).toBeNull();
    });
    check('Маркер сохранён', async () => {
        await expect(await Flow.getLocalStorageItem(key)).toBe('keep');
    });
    check('Исходный текст', async () => {
        await expect(Flow.fields.message()).toHaveValueEqual('Заказ: {status}');
    });
});
