import { expect, browser } from '@wdio/globals';
import Flow from '../../pages/Dispatch.js';
import dispatch, { openFlow } from '../../shared/dispatch.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#47
// prio: Normal
// casegroup: Адаптивность и снимки
// team: Academy
// env: local

describe('Смена ширины и длинный Output', () => {
    openFlow();
    const message = 'Ш'.repeat(80);
    const card = Flow.getTaskCard('Email');
    auto('Сузить окно', async () => {
        await browser.setWindowSize(540, 850);
    });
    dispatch({ message });
    it('Раскрыть ответ', async () => {
        await card.output().click();
    });
    check('Одна колонка', async () => {
        await expect(await Flow.layout()).toEqual({ stacked: true, overflow: false });
    });
    auto('Расширить окно', async () => {
        await browser.setWindowSize(1280, 900);
    });
    check('Две колонки', async () => {
        await expect(await Flow.layout()).toEqual({ stacked: false, overflow: false });
    });
    check('Текст не потерян', async () => {
        await expect(card.details()).toHaveTextIncludes(message);
    });
    check('Форма видима на широком экране', async () => {
        await expect(Flow.run).toHaveLocationAboveOrEqual('x', 0);
    });
    check('Кнопка расположена под полем сообщения', async () => {
        await expect(Flow.run).toHaveLocationAbove(
            'y',
            (await Flow.fields.message().getLocation('y')) +
                (await Flow.fields.message().getSize('height')),
        );
    });
    check('Кнопка внутри окна', async () => {
        await expect(Flow.run).toHaveLocationBetweenOrEqual('x', [
            0,
            1280 - (await Flow.run.getSize('width')),
        ]);
    });
    check('Длинный текст переносится', async () => {
        await expect(card.details()).toHaveCssPropertyEqual('overflow-wrap', 'anywhere');
    });
});
