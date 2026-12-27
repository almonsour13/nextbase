type LogContext = Record<string, unknown>;

function write(
  level: "info" | "warn" | "error",
  message: string,
  context?: LogContext,
) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...(context ? { context } : {}),
  };

  const serialized = JSON.stringify(entry);

  if (level === "error") {
    console.error(serialized);
    return;
  }

  if (level === "warn") {
    console.warn(serialized);
    return;
  }

  console.info(serialized);
}

/**
 * Minimal structured logger. Never pass passwords, tokens, cookies,
 * authorization headers, or other secrets in context.
 */
export const logger = {
  info: (message: string, context?: LogContext) =>
    write("info", message, context),
  warn: (message: string, context?: LogContext) =>
    write("warn", message, context),
  error: (message: string, context?: LogContext) =>
    write("error", message, context),
};
