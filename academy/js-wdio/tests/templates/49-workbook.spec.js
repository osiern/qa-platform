import { expect } from '@wdio/globals';
import Library from '../../pages/Library.js';
import Flow from '../../pages/Dispatch.js';
import { openFlow } from '../../shared/dispatch.js';
import { createWorkbook, readExport, cleanWorkbooks } from '../../shared/workbook.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#49
// prio: Normal
// casegroup: Шаблоны и Excel
// team: Academy
// env: local

describe('Импорт шаблонов и проверка выгруженного XLSX', () => {
    const rows = [
        { label: 'Оплата', message: 'Спасибо за покупку' },
        { label: 'Выдача', message: 'Заказ: {status}' },
    ];
    let files;
    pre('Подготовить книгу с переставленными заголовками и ложный XLSX', async () => {
        files = await createWorkbook(rows);
    });
    after(cleanWorkbooks);
    openFlow();
    it('Открыть шаблоны', async () => {
        await Library.panel.click();
    });
    it('Загрузить книгу', async () => {
        await Library.uploadFile(files.valid);
    });
    check('Получены обе строки', async () => {
        await expect(Library.options).toHaveTextArrayEqual(rows.map((r) => r.label));
    });
    it('Попробовать загрузить текст под видом XLSX', async () => {
        await Library.uploadFile(files.invalid);
    });
    check('Есть сообщение об ошибке', async () => {
        await expect(Library.result).toHaveTextEqual('Ошибка импорта XLSX');
    });
    check('Шаблоны не потеряны', async () => {
        await expect(Library.options).toHaveTextArrayIncludesEach(['Оплата', 'Выдача']);
    });
    it('Применить второй шаблон', async () => {
        await Library.option('Выдача').click();
    });
    check('Подставлена правильная строка', async () => {
        await expect(Flow.fields.message()).toHaveValueEqual(rows[1].message);
    });
    it('Скачать книгу', async () => {
        await Library.download.click();
    });
    check('Файл на диске совпал с исходными данными', async () => {
        await expect(await readExport()).toEqual(
            rows.map(({ label, message }) => ({ Метка: label, Сообщение: message })),
        );
    });
    it('Открыть шаблон двойным щелчком', async () => {
        await Library.option('Оплата').doubleClick();
    });
    check('Двойной щелчок запустил предпросмотр', async () => {
        await expect(Flow.cards).toHaveElemArrayLengthEqual(3);
    });
});
