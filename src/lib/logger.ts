export type LogLevel = "DEBUG" | "INFO" | "WARN" | "ERROR";

const LEVEL_PRIORITY: Record<LogLevel, number> = {
  DEBUG: 10,
  INFO: 20,
  WARN: 30,
  ERROR: 40,
};

const SENSITIVE_KEY_PATTERN =
  /pass(word)?|token|session|cookie|secret|auth(orization)?|api[-_]?key|credential|database[-_]?url|connection[-_]?string|private[-_]?key/i;

const POSTGRES_URI_CREDENTIALS_PATTERN =
  /(postgres(?:ql)?:\/\/)([^:@\s]+):([^@\s]+)@/gi;

const BEARER_TOKEN_PATTERN = /\b(Bearer\s+)[A-Za-z0-9\-._~+/]+=*/gi;

function resolveConfiguredMinLevel(): LogLevel {
  const raw = process.env.LOG_LEVEL?.trim().toUpperCase();
  if (
    raw === "DEBUG" ||
    raw === "INFO" ||
    raw === "WARN" ||
    raw === "ERROR"
  ) {
    return raw;
  }
  return process.env.NODE_ENV === "production" ? "INFO" : "DEBUG";
}

export function sanitizeString(value: string): string {
  return value
    .replace(POSTGRES_URI_CREDENTIALS_PATTERN, "$1[REDACTED]:[REDACTED]@")
    .replace(BEARER_TOKEN_PATTERN, "$1[REDACTED]");
}

export function serializeError(err: unknown): Record<string, unknown> {
  if (err instanceof Error) {
    const record: Record<string, unknown> = {
      name: err.name,
      message: sanitizeString(err.message),
    };
    const maybeCode = (err as { code?: unknown }).code;
    if (typeof maybeCode === "string" || typeof maybeCode === "number") {
      record.code = maybeCode;
    }
    if (process.env.NODE_ENV !== "production" && err.stack) {
      record.stack = sanitizeString(err.stack);
    }
    return record;
  }
  if (typeof err === "string") {
    return { message: sanitizeString(err) };
  }
  return { message: "Unknown error" };
}

export function sanitizeLogValue(
  value: unknown,
  seen = new WeakSet<object>(),
  depth = 0
): unknown {
  if (value === null || value === undefined) return value;
  if (typeof value === "string") return sanitizeString(value);
  if (typeof value === "number" || typeof value === "boolean") return value;
  if (value instanceof Date) return value.toISOString();
  if (value instanceof Error) return serializeError(value);

  if (depth >= 5) {
    return "[Truncated]";
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeLogValue(item, seen, depth + 1));
  }

  if (typeof value === "object") {
    if (seen.has(value)) {
      return "[Circular]";
    }
    seen.add(value);

    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        out[key] = "[REDACTED]";
      } else {
        out[key] = sanitizeLogValue(val, seen, depth + 1);
      }
    }
    return out;
  }

  return String(value);
}

export interface LogPayload {
  timestamp: string;
  level: LogLevel;
  service: string;
  message: string;
  context?: Record<string, unknown>;
  error?: Record<string, unknown>;
}

function writeStructuredLine(level: LogLevel, line: string): void {
  if (level === "ERROR") {
    if (typeof process !== "undefined" && process.stderr?.write) {
      process.stderr.write(`${line}\n`);
      return;
    }
    console.error(line);
    return;
  }

  if (typeof process !== "undefined" && process.stdout?.write) {
    process.stdout.write(`${line}\n`);
    return;
  }

  if (level === "WARN") {
    console.warn(line);
  } else {
    console.info(line);
  }
}

export interface Logger {
  debug: (message: string, context?: Record<string, unknown>) => void;
  info: (message: string, context?: Record<string, unknown>) => void;
  warn: (message: string, context?: Record<string, unknown>) => void;
  error: (
    message: string,
    error?: unknown,
    context?: Record<string, unknown>
  ) => void;
}

export function createLogger(
  service: string,
  baseContext?: Record<string, unknown>
): Logger {
  const emit = (
    level: LogLevel,
    message: string,
    context?: Record<string, unknown>,
    error?: unknown
  ) => {
    const minLevel = resolveConfiguredMinLevel();
    if (LEVEL_PRIORITY[level] < LEVEL_PRIORITY[minLevel]) {
      return;
    }

    const mergedContext =
      baseContext || context
        ? (sanitizeLogValue({
            ...(baseContext ?? {}),
            ...(context ?? {}),
          }) as Record<string, unknown>)
        : undefined;

    const entry: LogPayload = {
      timestamp: new Date().toISOString(),
      level,
      service,
      message: sanitizeString(message),
      ...(mergedContext && Object.keys(mergedContext).length > 0
        ? { context: mergedContext }
        : {}),
      ...(error !== undefined ? { error: serializeError(error) } : {}),
    };

    writeStructuredLine(level, JSON.stringify(entry));
  };

  return {
    debug: (message, context) => emit("DEBUG", message, context),
    info: (message, context) => emit("INFO", message, context),
    warn: (message, context) => emit("WARN", message, context),
    error: (message, error, context) => emit("ERROR", message, context, error),
  };
}
