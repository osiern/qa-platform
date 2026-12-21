import { expect } from '@wdio/globals';
import Flow from '../../pages/Dispatch.js';
import dispatch, { openFlow } from '../../shared/dispatch.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#32
// prio: Normal
// casegroup: Этапы и журнал уведомлений
// team: Academy
// env: local

describe('Колонки журнала по заголовку', () => {
    openFlow();
    check('Журнал содержит больше трёх столбцов', async () => {
        await expect(Flow.columns).toHaveElemArrayLengthAbove(3);
    });
    const events = ['paid', 'ready', 'ready'];
    events.forEach((event, index) => dispatch({ event, channel: index === 1 ? 'Push' : 'Email' }));
    check('Сначала новые записи', async () => {
        await expect(await Flow.getColumnCellsTextByName('№')).toEqual(['3', '2', '1']);
    });
    check('Порядок событий', async () => {
        await expect(await Flow.getColumnCellsTextByName('Событие')).toEqual([
            'Готов к выдаче',
            'Готов к выдаче',
            'Оплачен',
        ]);
    });
    check('Порядок каналов', async () => {
        await expect(await Flow.getColumnCellsTextByName('Канал')).toEqual([
            'Email',
            'Push',
            'Email',
        ]);
    });
    check('Есть заголовок приоритета', async () => {
        await expect(Flow.columns).toHaveTextArrayIncludes('Приоритет');
    });
    check('Колонка события найдена по фрагменту', async () => {
        await expect(Flow.columns).toHaveTextArrayIncludesString('Событ');
    });
});
