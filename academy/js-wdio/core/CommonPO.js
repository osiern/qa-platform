import CommonQuery from './CommonQuery.js';

export default class CommonPO extends CommonQuery {
    getTimeDiff({ date, measurement = 'minutes', now = Date.now() }) {
        const unit = { minutes: 60000, seconds: 1000, milliseconds: 1 }[measurement];
        const timestamp = Date.parse(date);
        if (!unit || !Number.isFinite(timestamp)) throw new Error('Проверь дату и единицу времени');
        return (now - timestamp) / unit;
    }
}
