/** The shape a value has after crossing the API: dates become strings. */
export type Serialized<T> = T extends Date
    ? string
    : T extends (infer Item)[]
      ? Serialized<Item>[]
      : T extends object
        ? { [Key in keyof T]: Serialized<T[Key]> }
        : T;

/** Gives server-prefetched data the same shape as an API response. */
export const serialize = <T>(value: T) =>
    JSON.parse(JSON.stringify(value)) as Serialized<T>;
