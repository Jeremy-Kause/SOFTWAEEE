import { z } from "zod";
import * as account from "./account";
import * as catalog from "./catalog";
import * as chat from "./chat";
import * as demo from "./demo";
import { endpoints, type Endpoint } from "./endpoints";
import * as plan from "./plan";
import * as repair from "./repair";
import { apiErrorSchema, errorCodeSchema, errorStatus, type ErrorCode } from "./response";

type Json = Record<string, unknown>;
type Operation = Json & {
  security?: [];
  parameters?: { name: string; in: "path" | "query" }[];
  responses: Record<string, Json>;
};

const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
const content = (schema: Json) => ({ "application/json": { schema } });

// Buang bawaan konverter yang tidak berguna di OpenAPI; `$id` bahkan mengubah arah `$ref`
function clean(value: unknown): Json {
  return JSON.parse(JSON.stringify(value), (key, item) => {
    if (key === "$schema" || key === "$id") return undefined;
    if (key === "maximum" && item === Number.MAX_SAFE_INTEGER) return undefined;
    if (item?.format && item.pattern) delete item.pattern;
    return item;
  });
}

// Setiap export berakhiran Schema menjadi satu komponen bernama
function namedSchemas() {
  const registry = z.registry<{ id: string }>();
  const names = new Map<unknown, string>();
  const all = { ...account, ...catalog, ...chat, ...demo, ...plan, ...repair, apiErrorSchema, errorCodeSchema };

  // Diurutkan karena urutan export berbeda antara tsx dan Vitest
  for (const [key, schema] of Object.entries(all).sort(([a], [b]) => (a < b ? -1 : 1))) {
    if (!(schema instanceof z.ZodType)) continue;
    const name = key[0].toUpperCase() + key.slice(1).replace(/Schema$/, "");
    registry.add(schema, { id: name });
    names.set(schema, name);
  }
  const { schemas } = z.toJSONSchema(registry, { io: "input", uri: (id) => `#/components/schemas/${id}` });
  return { names, schemas: clean(schemas) };
}

function parameters({ path, query }: Endpoint) {
  const inPath = [...path.matchAll(/\{(\w+)\}/g)].map(([, name]) => ({
    name,
    in: "path" as const,
    required: true,
    schema: { type: "string" },
  }));
  const inQuery = Object.entries((query?.shape ?? {}) as Record<string, z.ZodType>).map(([name, schema]) => ({
    name,
    in: "query" as const,
    required: !schema.safeParse(undefined).success,
    schema: clean(z.toJSONSchema(schema, { io: "input" })),
  }));
  return [...inPath, ...inQuery];
}

function responses(endpoint: Endpoint, names: Map<unknown, string>) {
  const success = endpoint.data
    ? content({
        type: "object",
        required: ["status", "message", "data"],
        properties: {
          status: { const: "success" },
          message: { type: "string" },
          data: ref(names.get(endpoint.data)!),
        },
      })
    : { "text/event-stream": { schema: { type: "string" } } };

  const codes: ErrorCode[] = [
    ...(endpoint.public ? [] : ["UNAUTHORIZED" as const]),
    ...(endpoint.errors ?? []),
    "INTERNAL_ERROR",
  ];
  const result: Record<string, Json> = {
    [endpoint.status ?? 200]: { description: "Berhasil", content: success },
  };
  for (const status of new Set(codes.map((code) => errorStatus[code]))) {
    result[status] = {
      description: codes.filter((code) => errorStatus[code] === status).join(", "),
      content: content(ref("ApiError")),
    };
  }
  return result;
}

export function buildOpenApi() {
  const { names, schemas } = namedSchemas();
  const paths: Record<string, Record<string, Operation>> = {};

  for (const endpoint of endpoints) {
    const params = parameters(endpoint);
    paths[endpoint.path] ??= {};
    paths[endpoint.path][endpoint.method] = {
      operationId: endpoint.id,
      summary: endpoint.summary,
      ...(endpoint.public && { security: [] as [] }),
      ...(params.length && { parameters: params }),
      ...(endpoint.body && {
        requestBody: { required: true, content: content(ref(names.get(endpoint.body)!)) },
      }),
      responses: responses(endpoint, names),
    };
  }

  return {
    openapi: "3.1.0",
    info: {
      title: "TRAVELWAEEE API",
      version: "0.1.0",
      description:
        "Login lewat POST /api/auth/sign-in/email (Better Auth), lalu kirim cookie sesinya. " +
        "Di HTTPS nama cookie berawalan __Secure-. Penjelasan tiap endpoint ada di Docs/API.md.",
    },
    servers: [{ url: "http://localhost:3000" }],
    security: [{ cookieAuth: [] }],
    paths,
    components: {
      securitySchemes: { cookieAuth: { type: "apiKey", in: "cookie", name: "better-auth.session_token" } },
      schemas,
    },
  };
}
