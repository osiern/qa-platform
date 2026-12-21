declare const pre: Mocha.TestFunction;
declare const auto: Mocha.TestFunction;
declare const check: Mocha.TestFunction;
type TextTag =
    | 'span'
    | 'div'
    | 'p'
    | 'a'
    | 'button'
    | 'label'
    | 'td'
    | 'th'
    | 'dt'
    | 'li'
    | 'strong'
    | 'b'
    | 'small'
    | 'dd'
    | 'legend'
    | 'summary'
    | 'option'
    | 'h1'
    | 'h2';
type TextQueries = {
    [K in `${TextTag}Text$`]: (
        text: string,
        match?: '*' | '',
    ) => ReturnType<WebdriverIO.Element['$']>;
} & {
    [K in `${TextTag}Text$$`]: (
        text: string,
        match?: '*' | '',
    ) => ReturnType<WebdriverIO.Element['$$']>;
};
declare namespace WebdriverIO {
    interface Browser {
        waitForDisplayedAny(selectors: string[], timeout?: number): Promise<string>;
        mockDate(value: string | number | null): Promise<void>;
    }
    interface Element extends TextQueries {
        waitForPositionStop(timeout?: number): Promise<void>;
    }
}
