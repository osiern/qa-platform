import Excel from 'exceljs';
import { writeFile, mkdir, stat, unlink, rmdir } from 'node:fs/promises';
import { join } from 'node:path';
import { browser } from '@wdio/globals';
import { downloads } from '../config/paths.js';
const path = (name) => join(downloads, name + '.xlsx');
export async function createWorkbook(rows) {
    await mkdir(downloads, { recursive: true });
    const book = new Excel.Workbook();
    const sheet = book.addWorksheet('Шаблоны');
    sheet.addRow(['Сообщение', 'Метка']);
    for (const { message, label } of rows) sheet.addRow([message, label]);
    await book.xlsx.writeFile(path('import'));
    await writeFile(path('broken'), 'Это текстовый файл');
    return { valid: path('import'), invalid: path('broken') };
}
export async function readExport() {
    const book = new Excel.Workbook();
    await browser.waitUntil(
        async () => {
            try {
                return (await stat(path('templates'))).size > 0;
            } catch (error) {
                if (error.code === 'ENOENT') return false;
                throw error;
            }
        },
        { timeoutMsg: 'Chrome не завершил загрузку templates.xlsx' },
    );
    await book.xlsx.readFile(path('templates'));
    const [headers, ...rows] = book.worksheets[0]
        .getSheetValues()
        .slice(1)
        .map((row) => row.slice(1));
    return rows.map((row) => Object.fromEntries(headers.map((key, i) => [key, row[i]])));
}
export async function cleanWorkbooks() {
    for (const file of ['import', 'broken', 'templates']) {
        try {
            await unlink(path(file));
        } catch (e) {
            if (e.code !== 'ENOENT') throw e;
        }
    }
    try {
        await rmdir(downloads);
    } catch (e) {
        if (e.code !== 'ENOENT' && e.code !== 'ENOTEMPTY') throw e;
    }
}
