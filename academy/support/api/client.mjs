import { baseURL } from '../env.mjs';

export async function request(path, { method = 'GET', body, token } = {}) {
    const response = await fetch(new URL(path, baseURL), {
        method,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: 'Bearer ' + token } : {}),
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error(method + ' ' + path + ' HTTP ' + response.status);
    if (response.status !== 204) return response.json();
}
