import test from "node:test";
import assert from "node:assert/strict";
import {
  createLogger,
  sanitizeLogValue,
  sanitizeString,
  serializeError,
} from "../src/lib/logger.ts";

test("Logger redacts sensitive keys, Postgres credentials, and Bearer tokens", () => {
  const sanitized = sanitizeLogValue({
    userId: "u-123",
    password: "super-secret-password",
    sessionToken: "tok_abc123",
    cookie: "better-auth.session_token=xyz",
    secret: "my-secret",
    nested: {
      authorization: "Bearer eyJhbGciOiJIUzI1NiJ9.payload.sig",
      databaseUrl: "postgresql://admin:pass123@db.internal:5432/app",
    },
  }) as Record<string, unknown>;

  assert.equal(sanitized.userId, "u-123");
  assert.equal(sanitized.password, "[REDACTED]");
  assert.equal(sanitized.sessionToken, "[REDACTED]");
  assert.equal(sanitized.cookie, "[REDACTED]");
  assert.equal(sanitized.secret, "[REDACTED]");

  const nested = sanitized.nested as Record<string, unknown>;
  assert.equal(nested.authorization, "[REDACTED]");
  assert.equal(nested.databaseUrl, "[REDACTED]");

  assert.equal(
    sanitizeString("Failed connecting to postgresql://sky:s3cr3t@localhost:5432/db"),
    "Failed connecting to postgresql://[REDACTED]:[REDACTED]@localhost:5432/db"
  );
  assert.equal(
    sanitizeString("Header: Bearer abc.def.ghi"),
    "Header: Bearer [REDACTED]"
  );
});

test("Logger handles circular references and Error serialization safely", () => {
  const circular: Record<string, unknown> = { ok: true };
  circular.self = circular;
  const out = sanitizeLogValue(circular) as Record<string, unknown>;
  assert.equal(out.ok, true);
  assert.equal(out.self, "[Circular]");

  const errObj = serializeError(
    new Error("Cannot connect postgresql://user:pw@localhost:5432/db")
  );
  assert.equal(errObj.name, "Error");
  assert.equal(
    errObj.message,
    "Cannot connect postgresql://[REDACTED]:[REDACTED]@localhost:5432/db"
  );
});

test("createLogger writes structured JSON to stdout/stderr and respects LOG_LEVEL", () => {
  const stdoutLines: string[] = [];
  const stderrLines: string[] = [];
  const origStdoutWrite = process.stdout.write.bind(process.stdout);
  const origStderrWrite = process.stderr.write.bind(process.stderr);
  const prevLevel = process.env.LOG_LEVEL;

  process.env.LOG_LEVEL = "INFO";
  process.stdout.write = ((chunk: string | Uint8Array) => {
    stdoutLines.push(String(chunk));
    return true;
  }) as typeof process.stdout.write;
  process.stderr.write = ((chunk: string | Uint8Array) => {
    stderrLines.push(String(chunk));
    return true;
  }) as typeof process.stderr.write;

  try {
    const logger = createLogger("test:service");
    logger.debug("Should be filtered out");
    logger.info("Request succeeded", { userId: "u1", token: "secret-tok" });
    logger.warn("Slow query", { durationMs: 450 });
    logger.error("Query failed", new Error("DB error"), {
      cookie: "session=abc",
    });

    assert.equal(stdoutLines.length, 2);
    assert.equal(stderrLines.length, 1);

    const infoParsed = JSON.parse(stdoutLines[0]);
    assert.equal(infoParsed.level, "INFO");
    assert.equal(infoParsed.service, "test:service");
    assert.equal(infoParsed.message, "Request succeeded");
    assert.ok(infoParsed.timestamp);
    assert.equal(infoParsed.context.userId, "u1");
    assert.equal(infoParsed.context.token, "[REDACTED]");

    const errParsed = JSON.parse(stderrLines[0]);
    assert.equal(errParsed.level, "ERROR");
    assert.equal(errParsed.context.cookie, "[REDACTED]");
    assert.equal(errParsed.error.message, "DB error");
  } finally {
    process.stdout.write = origStdoutWrite;
    process.stderr.write = origStderrWrite;
    if (prevLevel === undefined) delete process.env.LOG_LEVEL;
    else process.env.LOG_LEVEL = prevLevel;
  }
});
