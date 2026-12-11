export type LogLevel = "info" | "warn" | "error";

export type LogContext = Record<string, string | number | boolean | undefined>;

export function createLogger(service: string) {
  function write(level: LogLevel, message: string, context: LogContext = {}) {
    const entry = {
      ts: new Date().toISOString(),
      service,
      level,
      message,
      ...context,
    };
    // Structured one-line JSON for demos / log pipelines.
    process.stdout.write(`${JSON.stringify(entry)}\n`);
  }

  return {
    info: (message: string, context?: LogContext) => write("info", message, context),
    warn: (message: string, context?: LogContext) => write("warn", message, context),
    error: (message: string, context?: LogContext) => write("error", message, context),
  };
}
