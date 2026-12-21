export { baseURL } from '../../support/env.mjs';
export const workers = Number(process.env.QA_WORKERS ?? 1);
if (!Number.isInteger(workers) || workers < 1 || workers > 8)
    throw new Error('QA_WORKERS должен быть от 1 до 8');
export const headed = process.env.HEADED === '1';
export const slowMo = Number(process.env.SLOW_MO || 0);
