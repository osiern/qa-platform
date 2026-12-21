import { expect } from '@wdio/globals';
import Flow from '../../pages/Dispatch.js';
import dispatch, { openFlow } from '../../shared/dispatch.js';
import Network from '../../core/Network.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#44
// prio: Normal
// casegroup: Этапы и журнал уведомлений
// team: Academy
// env: local

describe('Итоговый сценарий для двух каналов', () => {
    openFlow();
    const net = new Network(Flow.path);
    auto('Включить запись запросов', async () => {
        await net.captureRequests();
    });

    const labels = { paid: 'Оплачен', ready: 'Готов к выдаче' };
    const plans = ['Email', 'Push'].flatMap((channel) =>
        Object.keys(labels).map((event) => ({
            channel,
            event,
            urgent: event === 'ready',
            message: 'Статус: {status}',
        })),
    );
    for (const plan of plans) {
        const { channel, event, urgent } = plan;
        dispatch(plan);
        const card = Flow.getTaskCard(channel);
        it('Открыть ' + channel + ' / ' + event, async () => {
            await card.output().click();
        });
        check('Результат ' + channel + ' / ' + event, async () => {
            await expect(card.details()).toHaveTextEqual(
                'status_code:200 · ' + (urgent ? 'high' : 'normal') + ' · Статус: ' + labels[event],
            );
        });
    }
    check('Все запросы по порядку', async () => {
        await expect((await net.requests()).map((r) => r.body)).toEqual(plans);
    });
    check('Новые строки сверху', async () => {
        await expect(await Flow.getColumnCellsTextByName('Канал')).toEqual(
            plans.map((p) => p.channel).reverse(),
        );
    });
    check('Четыре успешных ответа', async () => {
        await expect((await net.requests()).map((r) => r.status)).toEqual([200, 200, 200, 200]);
    });
    check('Последняя отправка для Push', async () => {
        await expect(Flow.headings).toHaveTextArrayIncludesMatch(/^Push$/);
    });
    check('Последовательность событий', async () => {
        await expect((await Flow.getRecords()).map((r) => r.Событие)).toEqual(
            plans.toReversed().map((p) => labels[p.event]),
        );
    });
});
