// Сверяем реестр сайта, имена файлов и конспект перед запуском браузера.
import assert from 'node:assert/strict';
import { specPaths as specs, suites } from '../js-wdio/suites.js';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const file = (name) => new URL(name, import.meta.url);
const read = (name) => readFile(file(name), 'utf8');
const doc = await read('../docs/WDIO-PRACTICE.md');
const source = await read('../../shop/static/wdio-cases.js');
// TypeScript читает статический массив без выполнения кода сайта.
const parse = (name, code) =>
    ts.createSourceFile(name, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
const registry = parse('wdio-cases.js', source).statements[0].declarationList.declarations[0]
    .initializer.elements;
assert.equal(specs.length, 50, 'Нужны ровно 50 пронумерованных сценариев');
assert.equal(registry.length, specs.length);
for (const [index, name] of specs.entries()) {
    const id = String(index + 1).padStart(2, '0');
    const info = Object.fromEntries(
        registry[index].properties.map((p) => [p.name.text, p.initializer.text]),
    );
    assert.equal(info.id, id);
    assert.equal(info.js, name);
    const [group, filename, extra] = name.split('/');
    assert.ok(!extra && filename?.startsWith(id + '-'), name);
    assert.ok(suites[group]?.length, group);
    assert.ok(info.section, name);

    const section = doc.split('## ' + id + '\n')[1]?.split('\n## ')[0];
    assert.ok(section?.includes('../js-wdio/tests/' + name), 'Нет ссылки в разделе ' + id);
    const code = await read('../js-wdio/tests/' + name);
    assert.ok(code.includes('// casegroup: ' + info.section), name);
    const tree = parse(name, code);
    for (const node of tree.statements.filter(ts.isImportDeclaration)) {
        const ref = node.moduleSpecifier.text;
        if (ref.startsWith('.'))
            assert.ok(
                existsSync(new URL(ref, file('../js-wdio/tests/' + name))),
                name + ' → ' + ref,
            );
    }
    assert.equal(tree.parseDiagnostics.length, 0, name);
    let describeCount = 0;
    function inspect(n) {
        if (ts.isCallExpression(n)) {
            const call = n.expression.getText(tree);
            if (call === 'describe') describeCount++;
            assert.ok(
                !/^(describe|it|check|pre|auto)\.(skip|only)$/.test(call),
                'Ограничение прогона в ' + name,
            );
        }
        ts.forEachChild(n, inspect);
    }
    inspect(tree);
    assert.equal(describeCount, 1, name);
}
// Удалённый метод или новый геттер не должен остаться незамеченным в справочнике.
const pages = ['ShopPage', 'shop/Auth', 'shop/Cart', 'shop/Catalog', 'shop/Orders'];
const members = [];
function collectMembers(node) {
    if (ts.isMethodDeclaration(node) || ts.isGetAccessorDeclaration(node)) {
        members.push(node.name.text);
    }
    ts.forEachChild(node, collectMembers);
}
for (const name of pages) {
    const page = parse(name, await read('../js-wdio/pages/' + name + '.js'));
    assert.equal(page.parseDiagnostics.length, 0, name);
    collectMembers(page);
}
const table = doc.split('## Карта методов ShopPage')[1];
const documented = Array.from(table.matchAll(/`(\w+)`/g), (match) => match[1]);
assert.deepEqual(documented.sort(), members.sort(), 'Обнови карту методов ShopPage');

console.log(
    '50 сценариев JS в ' +
        Object.keys(suites).length +
        ' разделах совпадают с реестром сайта и условиями.',
);
