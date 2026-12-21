import { expect } from '@wdio/globals';
import Network from '../../core/Network.js';
import Flow from '../../pages/Dispatch.js';
import dispatch, { openFlow, configure } from '../../shared/dispatch.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#25
// prio: Normal
// casegroup: Форма уведомлений и черновики
// team: Academy
// env: local

describe('Длина сообщения 81 и 80', () => {
    openFlow();
    check('Проверить идентификатор запуска', async () => {
        await expect(Flow.run).toHaveAttributeMatch('id', /^run$/);
    });
    check('У поля есть ширина в символах', async () => {
        await expect(Flow.fields.message()).toHavePropertyNumberAbove('cols', 0);
    });
    const net = new Network(Flow.path);
    auto('Записать запросы', async () => {
        await net.captureRequests();
    });

    check('Имя кнопки', async () => {
        await expect(await Flow.run.getComputedLabel()).toBe('Запустить');
    });
    check('Роль кнопки', async () => {
        await expect(await Flow.run.getComputedRole()).toBe('button');
    });
    check('Подсказка связана с полем', async () => {
        const hint = await Flow.getElementFromAriaDescribedBy(Flow.fields.message());
        await expect(hint).toHaveTextIncludes('80 символов');
    });

    configure({ message: '' });
    it('Попытаться запустить', async () => {
        await Flow.run.click();
    });
    check('Текст пуст', async () => {
        await expect(Flow.fields.message()).toHaveValueEmpty();
    });
    check('Фокус возвращён', async () => {
        await expect(Flow.fields.message()).toBeFocused();
    });
    check('Подсказка видна', async () => {
        await expect(Flow.notice).toHaveTextEqual('Введите сообщение');
    });
    check('Журнал пуст', async () => {
        await expect(Flow.rows).toHaveElemArrayLengthEqual(0);
    });

    check('Статус доступен по роли', async () => {
        await expect(Flow.findByRole$('status')).toHaveTextEqual('Введите сообщение');
    });
    configure({ message: '   ' });
    it('Отправить пробелы', async () => {
        await Flow.run.click();
    });
    check('Есть ошибка', async () => {
        await expect(Flow.fields.message()).toHaveAttribute('aria-invalid', 'true');
    });

    const limit = 'Я'.repeat(80);
    configure({ message: limit + 'я' });
    it('Отправить длинное сообщение', async () => {
        await Flow.run.click();
    });
    check('Превышен лимит', async () => {
        await expect(Flow.notice).toHaveTextEqual('Максимум 80 символов');
    });

    check('Запросов до исправления нет', async () => {
        await expect(await net.requests()).toHaveLength(0);
    });
    dispatch({ message: limit });
    check('Одна успешная попытка', async () => {
        await expect(await net.requests()).toHaveLength(1);
    });
    check('Ошибка снята', async () => {
        await expect(Flow.fields.message()).toHaveAttributeEqual('aria-invalid', 'false');
    });
    check('Одна строка', async () => {
        await expect(Flow.rows).toHaveElemArrayLengthEqual(1);
    });
    const template = Flow.getTaskCard('Template');
    it('Раскрыть результат', async () => {
        await template.output().click();
    });
    check('Нет обрезки', async () => {
        await expect(template.details()).toHaveTextEqual(limit);
    });
});
