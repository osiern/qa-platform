import { expect, browser } from '@wdio/globals';
import Flow from '../../pages/Dispatch.js';
import { openFlow, runFlow } from '../../shared/dispatch.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#36
// prio: Normal
// casegroup: Форма уведомлений и черновики
// team: Academy
// env: local

describe('Повреждённый JSON', () => {
    openFlow();
    auto('Подложить испорченные данные', async () => {
        await Flow.setLocalStorageItem(Flow.draftKey, '{');
    });
    it('Обновить', async () => {
        await browser.refresh();
    });
    check('Понятная ошибка', async () => {
        await expect(Flow.notice).toHaveTextEqual('Черновик повреждён');
    });
    check('Ключ удалён', async () => {
        await expect(await Flow.getLocalStorageItem(Flow.draftKey)).toBeNull();
    });
    runFlow();
    check('Запуск работает', async () => {
        await expect(Flow.notice).toHaveTextEqual('Готово');
    });
    auto('Записать корректный JSON неверной схемы', async () => {
        await Flow.setLocalStorageItem(Flow.draftKey, JSON.stringify({ channel: 'Fax' }));
    });
    it('Перезагрузить несовместимый черновик', async () => {
        await browser.refresh();
    });
    check('Схема отклонена', async () => {
        await expect(Flow.notice).toHaveTextEqual('Черновик повреждён');
    });
    check('Текст по умолчанию', async () => {
        await expect(Flow.fields.message()).toHaveValueIncludes('{status}');
    });
});
