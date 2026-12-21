import { $, $$ } from '@wdio/globals';

class Academy {
    get link() {
        return $('a[href="/static/academy.html"]');
    }
    get cards() {
        return $$('article.card');
    }
    get marker() {
        return $('article.card input');
    }
    get progress() {
        return $('#progress');
    }
    get section() {
        return $('#suite-filter');
    }
    get suiteCommand() {
        return $('#suite-command');
    }
    get search() {
        return $('input[type="search"]');
    }
    get theory() {
        return $('a[href="/static/wdio-theory.html"]');
    }
    get chapters() {
        return $$('article h2');
    }
    get exampleCommand() {
        return $('#single');
    }
    get guideFolder() {
        return $('#folder');
    }
    get guideCommand() {
        return $('#group');
    }
    track(id) {
        return $('[data-track="' + id + '"]');
    }
}

export default new Academy();
