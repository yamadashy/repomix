const special = /[/*]/;
export const needsEscape = (value: string) => special.test(value); // path
/** Treat plain names as safe. */
export const isPlain = (value: string) => !needsEscape(value);
