import { request } from './client.mjs';

export const users = {
    register: (body) => request('/api/users', { method: 'POST', body }),
    login: (body) => request('/api/login', { method: 'POST', body }),
};
export const products = {
    create: (token, body) => request('/api/admin/products', { method: 'POST', token, body }),
};
export const orders = {
    list: (token) => request('/api/orders', { token }),
    get: (token, id) => request('/api/orders/' + encodeURIComponent(id), { token }),
};
