/** Quotes a value and stops spreadsheets from reading it as a formula. */
const cell = (value: unknown) => {
    const text = String(value ?? "");
    const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
    return `"${safe.replaceAll('"', '""')}"`;
};

export const toCsv = (rows: unknown[][]) =>
    rows.map((row) => row.map(cell).join(",")).join("\r\n");
