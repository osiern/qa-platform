import { baseURL } from '../../support/world.mjs';
async function request(method, id, body) {
    const res = await fetch(new URL('/api/templates' + (id ? '/' + id : ''), baseURL), {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: body ? JSON.stringify({ items: body }) : undefined,
    });
    if (!res.ok) throw new Error(method + ' templates: ' + res.status);
    if (res.status !== 204) return res.json();
}
export const createSingleEntity = (items) => request('POST', null, items);
export const getSingleEntity = (id) => request('GET', id);
export const updateSingleEntity = (id, items) => request('PUT', id, items);
export const deleteSingleEntity = (id) => request('DELETE', id);
export async function getEntities(id) {
    return (await getSingleEntity(id)).items;
}
