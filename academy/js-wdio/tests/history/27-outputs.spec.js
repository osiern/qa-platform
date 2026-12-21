import { expect } from '@wdio/globals';
import Flow from '../../pages/Dispatch.js';
import dispatch, { openFlow } from '../../shared/dispatch.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#27
// prio: Normal
// casegroup: Этапы и журнал уведомлений
// team: Academy
// env: local

describe('Object.entries и результаты этапов', () => {
    openFlow();
    dispatch({ message: 'Заказ: {status}' });
    const outputs = {
        Webhook: 'paid',
        Template: 'Заказ: Оплачен',
        Email: 'status_code:200 · normal · Заказ: Оплачен',
    };
    Object.entries(outputs).forEach(([name, text]) => {
        const stage = Flow.getTaskCard(name);
        it('Открыть ' + name, async () => {
            await stage.output().click();
        });
        check('Результат ' + name, async () => {
            await expect(stage.details()).toHaveTextEqual(text);
        });
    });
    check('Все карточки на месте', async () => {
        await expect(Flow.cards).toHaveAttributeArrayIncludesEach(
            'data-title',
            Object.keys(outputs),
        );
    });
});
