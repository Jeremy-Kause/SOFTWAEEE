// Tolak semua pilihan perbaikan yang sedang ditawarkan (Docs/API.md, endpoint 15).
import { rejectRepairs } from "@buywaee/core";
import { ok } from "@/lib/api-route";
import { withSession } from "@/lib/session";

type Context = { params: Promise<{ planId: string }> };

export const POST = withSession(async (_request, userId, { params }: Context) =>
  ok("Semua pilihan perbaikan ditolak", await rejectRepairs(userId, (await params).planId)),
);
