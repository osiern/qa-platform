import { request as send } from '../../support/api/client.mjs';

function request(method, id, body) {
    return send('/api/templates' + (id ? '/' + encodeURIComponent(id) : ''), {
        method,
        body: body ? { items: body } : undefined,
    });
}
export const createSingleEntity = (items) => request('POST', null, items);
export const getSingleEntity = (id) => request('GET', id);
export const updateSingleEntity = (id, items) => request('PUT', id, items);
export const deleteSingleEntity = (id) => request('DELETE', id);
export async function getEntities(id) {
    return (await getSingleEntity(id)).items;
}
