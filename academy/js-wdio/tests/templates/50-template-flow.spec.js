import { expect, browser } from '@wdio/globals';
import { randomUUID } from 'node:crypto';
import Flow from '../../pages/Dispatch.js';
import Library from '../../pages/Library.js';
import fillFields from '../../shared/fillFields.js';
import { runFlow } from '../../shared/dispatch.js';
import {
    createSingleEntity,
    getEntities,
    getSingleEntity,
    updateSingleEntity,
    deleteSingleEntity,
} from '../../shared/templates.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#50
// prio: Normal
// casegroup: Шаблоны и Excel
// team: Academy
// env: local

describe('Шаблоны через API, поиск, Shadow DOM и перенос переменной', () => {
    const label = 'Заказ ' + randomUUID().slice(0, 8);
    const rows = [
        { label: 'Приветствие', message: 'Здравствуйте' },
        { label, message: 'Статус заказа: ' },
    ];
    let id;
    let removed = false;
    pre('Создать временный набор', async () => {
        ({ id } = await createSingleEntity(rows.slice(0, 1)));
    });
    after(async () => {
        if (id && !removed) await deleteSingleEntity(id);
    });
    check('В наборе одно приветствие', async () => {
        await expect(await getSingleEntity(id)).toMatchObject({ items: rows.slice(0, 1) });
    });
    it('Добавить шаблон с уникальной меткой', async () => {
        await updateSingleEntity(id, rows);
    });
    check('Обе метки сохранены', async () => {
        await expect((await getEntities(id)).map((r) => r.label)).toEqual(rows.map((r) => r.label));
    });
    it('Перейти по ссылке на набор', async () => {
        await Library.openById(id);
    });
    check('В ссылке есть идентификатор', async () => {
        await expect(browser).toHaveUrlParamExist('set');
    });
    check('Открыт созданный набор', async () => {
        await expect(browser).toHaveUrlParamEqual('set', id);
    });
    check('Включён режим библиотеки', async () => {
        await expect(browser).toHaveUrlParamArrayIncludes('view', 'library');
    });
    check('Шаблоны загружены', async () => {
        await expect(Library.options).toHaveElemArrayLengthEqual(2);
    });
    fillFields([
        {
            name: 'Метка',
            dropdown: Library.lookupField,
            inputValue: 'Заказ',
            option: Library.option,
            value: label,
        },
    ]);
    check('Фильтр оставил одну строку', async () => {
        await expect(Library.options).toHaveTextArrayEqual([label]);
    });
    check('Текст очищен от внешних пробелов', async () => {
        await expect(Flow.fields.message()).toHaveValueEqual('Статус заказа:');
    });
    fillFields([{ name: 'Статус', dragFrom: () => Library.chip, input: Flow.fields.message }]);
    const expected = 'Статус заказа:{status}';
    check('Переменная в конце текста', async () => {
        await expect(Flow.fields.message()).toHaveValueEqual(expected);
    });
    auto('Изолировать буфер обмена вкладки', async () => {
        await Library.isolateClipboard();
    });
    it('Скопировать шаблон', async () => {
        await Library.copy.click();
    });
    check('Скопирован исходный шаблон', async () => {
        await expect(browser).toHaveClipboardEqual(expected);
    });
    runFlow();
    const email = Flow.getTaskCard('Email');
    it('Раскрыть итог', async () => {
        await email.output().click();
    });
    check('В результате подставлен статус', async () => {
        await expect(email.details()).toHaveTextEqual(
            'status_code:200 · normal · Статус заказа:Оплачен',
        );
    });
    it('Удалить временную коллекцию', async () => {
        await deleteSingleEntity(id);
        removed = true;
    });
    it('Открыть устаревшую ссылку', async () => {
        await Library.openById(id);
    });
    check('Удалённая коллекция больше недоступна', async () => {
        await expect(Library.result).toHaveTextEqual('Набор не найден');
    });
});
