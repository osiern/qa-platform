import Flow from '../pages/Dispatch.js';
import fillFields from './fillFields.js';

export function openFlow() {
    pre('Открыть редактор уведомлений', async () => {
        await Flow.goTo();
    });
}
export function runFlow() {
    it('Запустить обработку', async () => {
        await Flow.run.click();
    });
    auto('Дождаться завершения обработки', async () => {
        await Flow.waitForMaskToDisappear();
    });
}
export function configure({ channel, event, message, urgent } = {}) {
    const fields = Flow.fields;
    const steps = [];
    if (channel !== undefined) steps.push({ name: channel, radio: fields[channel.toLowerCase()] });
    if (event !== undefined) steps.push({ name: 'Событие', select: fields.event, value: event });
    if (message !== undefined)
        steps.push({ name: 'Сообщение', input: fields.message, value: message });
    if (urgent !== undefined)
        steps.push({ name: 'Приоритет', checkbox: fields.urgent, value: urgent });
    fillFields(steps);
}
export default function dispatch(options) {
    configure(options);
    runFlow();
}
