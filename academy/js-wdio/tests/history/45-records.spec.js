import { expect } from '@wdio/globals';
import Flow from '../../pages/Dispatch.js';
import dispatch, { openFlow } from '../../shared/dispatch.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#45
// prio: Normal
// casegroup: Этапы и журнал уведомлений
// team: Academy
// env: local

describe('Object.fromEntries и строки таблицы', () => {
    openFlow();
    dispatch({ channel: 'Email', urgent: false });
    dispatch({ channel: 'Push', urgent: true, event: 'ready' });
    dispatch({ channel: 'Email', urgent: false });
    check('Срочный запуск ровно один и это Push', async () => {
        const records = await Flow.getRecords();
        const urgent = records.filter((row) => row.Приоритет === 'Высокий');
        await expect(urgent).toEqual([
            { '№': '2', Канал: 'Push', Событие: 'Готов к выдаче', Приоритет: 'Высокий' },
        ]);
    });
    for (const [number, priority] of [
        ['1', 'Обычный'],
        ['2', 'Высокий'],
        ['3', 'Обычный'],
    ]) {
        check('Приоритет строки № ' + number, async () => {
            const cell = await Flow.findCellByAnotherCellInSameRow(number, 'Приоритет');
            await expect(cell).toHaveTextEqual(priority);
        });
    }
});
