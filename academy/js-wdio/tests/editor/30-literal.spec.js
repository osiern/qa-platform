import { expect } from '@wdio/globals';
import Flow from '../../pages/Dispatch.js';
import dispatch, { openFlow } from '../../shared/dispatch.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#30
// prio: Normal
// casegroup: Форма уведомлений и черновики
// team: Academy
// env: local

describe('Текст с разметкой и кавычками', () => {
    openFlow();
    const message = `<b>O'Reilly "QA"</b>`;
    dispatch({ message });
    const template = Flow.getTaskCard('Template');
    it('Открыть шаблон', async () => {
        await template.output().click();
    });
    check('Найден буквальный текст', async () => {
        const card = await template.card();
        await expect(card.divText$(message)).toHaveElemVisible();
    });
    check('Нет HTML-разметки', async () => {
        await expect(template.markup()).not.toExist();
    });

    dispatch({ message: '{status} / {id} / {status}', event: 'ready' });

    it('Открыть шаблон', async () => {
        await template.output().click();
    });
    check('Подставлены оба значения', async () => {
        await expect(template.details()).toHaveTextEqual('Готов к выдаче / {id} / Готов к выдаче');
    });
});
