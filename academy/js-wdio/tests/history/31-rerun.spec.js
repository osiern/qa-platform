import { expect } from '@wdio/globals';
import Flow from '../../pages/Dispatch.js';
import dispatch, { openFlow, runFlow } from '../../shared/dispatch.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#31
// prio: Normal
// casegroup: Этапы и журнал уведомлений
// team: Academy
// env: local

describe('Смена канала без устаревших элементов', () => {
    openFlow();
    const email = Flow.getTaskCard('Email');
    runFlow();
    it('Раскрыть первый результат', async () => {
        await email.output().click();
    });
    check('Есть первый ответ', async () => {
        await expect(email.details()).toHaveTextIncludes('normal');
    });
    dispatch({ channel: 'Push' });
    check('Email удалён', async () => {
        await expect(email.card()).not.toExist();
    });
    check('Push свёрнут', async () => {
        await expect(Flow.getTaskCard('Push').output()).toHaveAttribute('aria-expanded', 'false');
    });
    check('Обе записи сохранены', async () => {
        await expect(Flow.rows).toHaveElemArrayLengthEqual(2);
    });
    check('Актуальный канал есть в DOM', async () => {
        await expect(Flow.cards).toHaveAttributeArrayIncludesString('data-title', 'Push');
    });
    check('Карточка шаблона одна', async () => {
        await expect(Flow.headings).toHaveTextArrayEqual(['Webhook', 'Template', 'Push']);
    });
});
