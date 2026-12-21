type AcademyWait = { wait?: boolean };

declare namespace ExpectWebdriverIO {
    interface Matchers<R extends void | Promise<void>, T> {
        toHaveElemVisible(expected?: undefined, options?: AcademyWait): Promise<void>;
        toHaveElemClickable(expected?: undefined, options?: AcademyWait): Promise<void>;
        toHaveElemSelected(expected?: undefined, options?: AcademyWait): Promise<void>;
        toHaveElemExist(expected?: undefined, options?: AcademyWait): Promise<void>;
        toHaveElemEnabled(expected?: undefined, options?: AcademyWait): Promise<void>;
        toHaveElemArrayLengthEqual(expected: number, options?: AcademyWait): Promise<void>;
        toHaveElemArrayLengthAbove(expected: number, options?: AcademyWait): Promise<void>;
        toHaveElemArrayLengthAboveOrEqual(expected: number, options?: AcademyWait): Promise<void>;
        toHaveTextEqual(expected: string, options?: AcademyWait): Promise<void>;
        toHaveTextIncludes(expected: string, options?: AcademyWait): Promise<void>;
        toHaveTextMatch(expected: RegExp | string, options?: AcademyWait): Promise<void>;
        toHaveTextStartsWith(expected: string, options?: AcademyWait): Promise<void>;
        toHaveTextEmpty(expected?: undefined, options?: AcademyWait): Promise<void>;
        toHaveTextNumberAboveOrEqual(expected: number, options?: AcademyWait): Promise<void>;
        toHaveTextArrayEqual(expected: readonly string[], options?: AcademyWait): Promise<void>;
        toHaveTextArrayIncludes(expected: string, options?: AcademyWait): Promise<void>;
        toHaveTextArrayIncludesEach(
            expected: readonly string[],
            options?: AcademyWait,
        ): Promise<void>;
        toHaveTextArrayIncludesString(expected: string, options?: AcademyWait): Promise<void>;
        toHaveTextArrayIncludesMatch(
            expected: RegExp | string,
            options?: AcademyWait,
        ): Promise<void>;
        toHaveValueEqual(expected: string, options?: AcademyWait): Promise<void>;
        toHaveValueEmpty(expected?: undefined, options?: AcademyWait): Promise<void>;
        toHaveValueStartsWith(expected: string, options?: AcademyWait): Promise<void>;
        toHaveValueIncludes(expected: string, options?: AcademyWait): Promise<void>;
        toHaveValueMatch(expected: RegExp | string, options?: AcademyWait): Promise<void>;
        toHaveValueArrayEqual(expected: readonly string[], options?: AcademyWait): Promise<void>;
        toHaveValueNumberEqual(expected: number, options?: AcademyWait): Promise<void>;
        toHaveValueNumberBetweenOrEqual(
            expected: [number, number],
            options?: AcademyWait,
        ): Promise<void>;
        toHaveAttributeEqual(key: string, expected: string, options?: AcademyWait): Promise<void>;
        toHaveAttributeIncludes(
            key: string,
            expected: string,
            options?: AcademyWait,
        ): Promise<void>;
        toHaveAttributeStartsWith(
            key: string,
            expected: string,
            options?: AcademyWait,
        ): Promise<void>;
        toHaveAttributeEndsWith(
            key: string,
            expected: string,
            options?: AcademyWait,
        ): Promise<void>;
        toHaveAttributeMatch(
            key: string,
            expected: RegExp | string,
            options?: AcademyWait,
        ): Promise<void>;
        toHaveAttributeArrayEqual(
            key: string,
            expected: readonly string[],
            options?: AcademyWait,
        ): Promise<void>;
        toHaveAttributeArrayIncludesEach(
            key: string,
            expected: readonly string[],
            options?: AcademyWait,
        ): Promise<void>;
        toHaveAttributeArrayIncludesString(
            key: string,
            expected: string,
            options?: AcademyWait,
        ): Promise<void>;
        toHavePropertyEqual(key: string, expected: unknown, options?: AcademyWait): Promise<void>;
        toHavePropertyNumberAbove(
            key: string,
            expected: number,
            options?: AcademyWait,
        ): Promise<void>;
        toHaveCssPropertyEqual(
            key: string,
            expected: unknown,
            options?: AcademyWait,
        ): Promise<void>;
        toHaveLocationAbove(key: string, expected: number, options?: AcademyWait): Promise<void>;
        toHaveLocationAboveOrEqual(
            key: string,
            expected: number,
            options?: AcademyWait,
        ): Promise<void>;
        toHaveLocationBetweenOrEqual(
            key: string,
            expected: [number, number],
            options?: AcademyWait,
        ): Promise<void>;
        toHaveUrlEqual(expected: string, options?: AcademyWait): Promise<void>;
        toHaveUrlStartsWith(expected: string, options?: AcademyWait): Promise<void>;
        toHaveUrlEndsWith(expected: string, options?: AcademyWait): Promise<void>;
        toHaveUrlIncludes(expected: string, options?: AcademyWait): Promise<void>;
        toHaveUrlMatch(expected: RegExp | string, options?: AcademyWait): Promise<void>;
        toHaveUrlParamEqual(key: string, expected: string, options?: AcademyWait): Promise<void>;
        toHaveUrlParamExist(expected: string, options?: AcademyWait): Promise<void>;
        toHaveUrlParamArrayIncludes(
            key: string,
            expected: string,
            options?: AcademyWait,
        ): Promise<void>;
        toHaveClipboardEqual(expected: string, options?: AcademyWait): Promise<void>;
    }
}
