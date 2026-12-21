import { expect } from '@wdio/globals';
import Flow from '../../pages/Dispatch.js';
import { openFlow, runFlow } from '../../shared/dispatch.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#28
// prio: Normal
// casegroup: Этапы и журнал уведомлений
// team: Academy
// env: local

describe('Независимые карточки и Object.keys', () => {
    openFlow();
    runFlow();
    const expanded = { Webhook: false, Template: true, Email: false };
    const template = Flow.getTaskCard('Template');
    it('Раскрыть шаблон', async () => {
        await template.output().click();
    });
    Object.keys(expanded).forEach((name) => {
        check('В DOM есть Output этапа ' + name, async () => {
            await expect(Flow.getTaskCard(name).details()).toHaveElemExist();
        });
        check('Видимость ' + name, async () => {
            const details = expect(Flow.getTaskCard(name).details());
            await (expanded[name] ? details : details.not).toHaveElemVisible();
        });
    });
    it('Свернуть шаблон', async () => {
        await template.output().click();
    });
    check('Блок остался', async () => {
        await expect(template.details()).toHaveElemExist();
    });
    check('Текст скрыт', async () => {
        await expect(template.details()).not.toHaveElemVisible();
    });
    check('Состояние кнопки сброшено', async () => {
        await expect(template.output()).toHaveAttributeEqual('aria-expanded', 'false');
    });
});
