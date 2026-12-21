import { createWorld } from '../../support/world.mjs';

/**
 * Регистрирует подготовку данных через API и очистку после сценария.
 * Возвращает объект сразу, а заполняет его в шаге pre — как createServiceInAccount
 * в рабочем проекте. Поэтому поля world читаются только внутри шагов.
 *
 * @param {Parameters<typeof createWorld>[0]} [options]
 * @returns {import('../../support/world.mjs').World}
 */
export default function prepareWorld({
    productCount = 1,
    productOptions = [],
    register = true,
} = {}) {
    const world = {};

    pre(
        register
            ? `Создать пользователя и товары (${productCount} шт.) через API`
            : 'Подготовить уникальный email',
        async () => {
            Object.assign(world, await createWorld({ productCount, productOptions, register }));
        },
    );

    after(async () => {
        if (world.cleanup) await world.cleanup();
    });

    return world;
}
