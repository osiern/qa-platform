import { compareBaseline } from '../../core/visual.js';
import { expect } from '@wdio/globals';
import Flow from '../../pages/Dispatch.js';
import fillFields from '../../shared/fillFields.js';
import { openFlow } from '../../shared/dispatch.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#48
// prio: Normal
// casegroup: Адаптивность и снимки
// team: Academy
// env: local

describe('Снимок формы до и после сброса', () => {
    openFlow();
    let original;
    auto('Снять исходный вид', async () => {
        original = await Flow.snapshot();
        await compareBaseline(original);
    });
    const { push, event, message, urgent } = Flow.fields;
    const data = { status: 'ready' };
    fillFields([
        { name: 'Push', radio: push },
        { name: 'Другое событие', select: event, change: true },
        {
            name: 'Данные шаблона',
            input: message,
            value: data,
            json: true,
            clear: true,
            scroll: true,
            cycle: true,
        },
        { name: 'Высокий приоритет', toggle: urgent, isChecked: true },
    ]);
    check('JSON набран полностью', async () => {
        await expect(message()).toHaveValueEqual(JSON.stringify(data));
    });
    check('Выбрано другое событие', async () => {
        await expect(event()).toHaveValueEqual('ready');
    });
    check('Снимок фиксирует изменение', async () => {
        await expect(await Flow.checkSnapshot(original, 'edited')).toBeGreaterThan(0);
    });
    it('Вернуть начальные настройки', async () => {
        await Flow.reset.click();
    });
    check('Снимок совпадает после сброса', async () => {
        await expect(await Flow.checkSnapshot(original, 'reset')).toBe(0);
    });
});
