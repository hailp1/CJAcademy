import type { PrismaClient as PrismaClientType } from "@prisma/client";
import { PrismaClient as WasmPrismaClient } from "@prisma/client/wasm";
import { PrismaD1 } from "@prisma/adapter-d1";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClientType | undefined;
};

// Reuse WasmPrismaClient per D1 binding instance to avoid re-initializing WASM on every query
const d1ClientCache = new WeakMap<object, PrismaClientType>();

async function getCloudflareD1(): Promise<object | null> {
  try {
    const mod = await import("cloudflare:workers");
    return ((mod.env as { DB?: object })?.DB) ?? null;
  } catch {
    return null;
  }
}

export async function getDb(): Promise<PrismaClientType> {
  const d1 = await getCloudflareD1();
  if (d1) {
    const cached = d1ClientCache.get(d1);
    if (cached) return cached;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const adapter = new PrismaD1(d1 as any);
    const client = new WasmPrismaClient({ adapter }) as unknown as PrismaClientType;
    d1ClientCache.set(d1, client);
    return client;
  }
  if (!globalForPrisma.prisma) {
    const { PrismaClient } = await import("@prisma/client");
    globalForPrisma.prisma = new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    });
  }
  return globalForPrisma.prisma;
}

// Transparent async-resolving Proxy so all `await prisma.model.method(...)`
// calls automatically bind to Cloudflare D1 when running in Workers.
export const prisma: PrismaClientType = new Proxy({} as PrismaClientType, {
  get(_target, modelProp) {
    return new Proxy(
      {},
      {
        get(_mTarget, methodProp) {
          return async (...args: unknown[]) => {
            const db = await getDb();
            if (typeof modelProp === "string" && modelProp.startsWith("$")) {
              const fn = (db as unknown as Record<string, (...a: unknown[]) => unknown>)[modelProp];
              return fn.apply(db, args);
            }
            const model = (db as unknown as Record<string, Record<string, (...a: unknown[]) => unknown>>)[
              modelProp as string
            ];
            return model[methodProp as string].apply(model, args);
          };
        },
      }
    );
  },
});
