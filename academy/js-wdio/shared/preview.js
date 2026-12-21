import { baseURL } from '../../support/world.mjs';
import Flow from '../pages/Dispatch.js';

// Возвращаем Response, чтобы в отрицательных проверках видеть статус и тело ошибки.
export function postPreview(body) {
    return fetch(new URL(Flow.path, baseURL), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
}
