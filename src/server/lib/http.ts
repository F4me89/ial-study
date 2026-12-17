import type { FastifyReply, FastifyRequest } from "fastify";
import { z, type ZodType } from "zod";

export class HttpError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string,
  ) {
    super(message);
  }
}

export const notFound = (what: string) => new HttpError(404, `${what} not found`, "not_found");
export const badRequest = (message: string) => new HttpError(400, message, "bad_request");

/** Parses and validates input with zod; throws a 400 with readable issues on failure. */
export function parse<T>(schema: ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    const issues = result.error.issues.map((i) => `${i.path.join(".") || "input"}: ${i.message}`).join("; ");
    throw new HttpError(400, `Invalid request: ${issues}`, "validation");
  }
  return result.data;
}

export const body = <T>(req: FastifyRequest, schema: ZodType<T>) => parse(schema, req.body ?? {});
export const query = <T>(req: FastifyRequest, schema: ZodType<T>) => parse(schema, req.query ?? {});
export const params = <T>(req: FastifyRequest, schema: ZodType<T>) => parse(schema, req.params ?? {});

export const idParam = z.object({ id: z.string().min(1).max(128) });

export function sendError(reply: FastifyReply, err: unknown) {
  if (err instanceof HttpError) return reply.status(err.statusCode).send({ error: err.message, code: err.code });
  throw err;
}

/** Coerces "true"/"false"/"1"/"0" query values. */
export const boolish = z
  .union([z.boolean(), z.enum(["true", "false", "1", "0"])])
  .transform((v) => v === true || v === "true" || v === "1");

/** The status and JSON body sent for an error thrown by a route. */
export function errorReply(err: unknown): { status: number; body: { error: string; code?: string } } {
  if (err instanceof HttpError) return { status: err.statusCode, body: { error: err.message, code: err.code } };
  const e = err as { statusCode?: number; code?: string; message?: string };
  if (e.code === "FST_REQ_FILE_TOO_LARGE") return { status: 413, body: { error: "File is larger than 60 MB.", code: "too_large" } };
  if (e.statusCode && e.statusCode < 500) return { status: e.statusCode, body: { error: e.message ?? "Request failed.", code: e.code } };
  const msg = e.message ?? "";
  if (/FOREIGN KEY constraint failed/.test(msg)) return { status: 400, body: { error: "That would link records that do not belong together (for example a topic from another unit).", code: "constraint" } };
  if (/UNIQUE constraint failed/.test(msg)) return { status: 409, body: { error: "That record already exists.", code: "conflict" } };
  return { status: 500, body: { error: "Something went wrong. Your work is saved; try again.", code: "internal" } };
}
