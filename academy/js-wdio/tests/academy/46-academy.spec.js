import { expect, browser } from '@wdio/globals';

import Shop from '../../pages/ShopPage.js';
import Academy from '../../pages/Academy.js';
import openShop from '../../shared/openShop.js';
import { baseURL } from '../../../support/world.mjs';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#46
// prio: Normal
// casegroup: Задания и прогресс
// team: Academy
// env: local

describe('Академия и сохранение прогресса', () => {
    openShop();

    check('Открыт нужный стенд', async () => {
        await expect(browser).toHaveUrlStartsWith(baseURL);
    });
    it('Перейти к дополнительным условиям', async () => {
        await Shop.redirect.click();
    });
    check('Открылась страница упражнений', async () => {
        await expect(browser).toHaveUrlEndsWith('/static/scenarios.html');
    });
    it('Вернуться к магазину', async () => {
        await browser.back();
    });
    it('Перейти из магазина в академию', async () => {
        await Academy.link.click();
    });
    check('Адрес академии', async () => {
        await expect(browser).toHaveUrlEqual(new URL('/static/academy.html', baseURL).href);
    });
    check('Всего 90 заданий', async () => {
        await expect(Academy.progress).toHaveTextEqual('Разобрано: 0 / 90');
    });
    it('Показать только проверки журнала', async () => {
        await Academy.section.selectByAttribute('value', 'history');
    });
    check('В журнале семь сценариев', async () => {
        await expect(Academy.cards).toHaveElemArrayLengthEqual(7);
    });
    check('Команда запускает только выбранный раздел', async () => {
        await expect(Academy.suiteCommand).toHaveTextEqual('npm run test:js -- --suite history');
    });
    it('Найти сценарий по методу', async () => {
        await Academy.search.setValue('Object.values');
    });
    check('Одна карточка', async () => {
        await expect(Academy.cards).toHaveElemArrayLengthEqual(1);
    });
    it('Отметить решение', async () => {
        await Academy.marker.click();
    });
    it('Обновить страницу', async () => {
        await browser.refresh();
    });
    check('Прогресс восстановлен', async () => {
        await expect(Academy.progress).toHaveTextEqual('Разобрано: 1 / 90');
    });
    for (const [track, count] of Object.entries({ ts: 20, py: 20, js: 50 })) {
        it('Выбрать ' + track, async () => {
            await Academy.track(track).click();
        });
        check('Все условия ' + track, async () => {
            await expect(Academy.cards).toHaveElemArrayLengthEqual(count);
        });
    }
    it('Открыть конспект', async () => {
        await Academy.theory.click();
    });
    check('Видны главы', async () => {
        await expect(Academy.chapters).toHaveElemArrayLengthAboveOrEqual(24);
    });
    check('Разбор открывается на примере № 26', async () => {
        await expect(Academy.exampleCommand).toHaveTextEqual(
            'npm run test:js -- --spec js-wdio/tests/history/26-stages.spec.js',
        );
    });
    it('Выбрать в конспекте корзину', async () => {
        await Academy.guideFolder.selectByAttribute('value', 'cart');
    });
    check('Команда обновилась для корзины', async () => {
        await expect(Academy.guideCommand).toHaveTextEqual('npm run test:js -- --suite cart');
    });
    check('Пример выбран из нужной папки', async () => {
        await expect(Academy.exampleCommand).toHaveTextIncludes('js-wdio/tests/cart/');
    });
    it('Назад', async () => {
        await browser.back();
    });
    check('Возврат в академию', async () => {
        await expect(browser).toHaveUrlEndsWith('/static/academy.html');
    });
    check('Адрес содержит имя раздела', async () => {
        await expect(browser).toHaveUrlIncludes('/static/academy');
    });
});
