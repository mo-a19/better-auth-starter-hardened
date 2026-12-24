import { db } from "@/db";
import { account, session, user } from "@/db/schema";
import {
  and,
  asc,
  count,
  desc,
  eq,
  ilike,
  inArray,
  isNull,
  max,
  or,
  type SQL,
} from "drizzle-orm";
import { z } from "zod";

export interface UserWithDetails {
  id: string;
  name: string;
  email: string;
  verified: boolean;
  banned: boolean;
  banReason?: string;
  banExpires?: Date | null;
  accounts: string[];
  lastSignIn: Date | null;
  createdAt: Date;
  avatarUrl: string;
  role?: string;
}

const SORT_COLUMNS = {
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
};

const text = z.string().trim().max(200).optional().catch(undefined);

/** Wrong values fall back to a safe default instead of causing an error. */
export const userQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(100_000).catch(1),
  limit: z.coerce.number().int().min(1).max(100).catch(10),
  sortBy: z.enum(["name", "email", "role", "createdAt"]).catch("createdAt"),
  sortDirection: z.enum(["asc", "desc"]).catch("desc"),
  role: z.enum(["user", "admin"]).optional().catch(undefined),
  status: z.enum(["active", "banned"]).optional().catch(undefined),
  email: text,
  name: text,
});

const contains = (value: string) =>
  `%${value.replace(/[\\%_]/g, (character) => `\\${character}`)}%`;

/** Callers must check that the request comes from an admin. */
export async function getUsers(
  query: z.infer<typeof userQuerySchema>,
): Promise<{ users: UserWithDetails[]; total: number }> {
  const filters: (SQL | undefined)[] = [
    query.role && eq(user.role, query.role),
    query.email && ilike(user.email, contains(query.email)),
    query.name && ilike(user.name, contains(query.name)),
    query.status === "banned" ? eq(user.banned, true) : undefined,
    query.status === "active"
      ? or(isNull(user.banned), eq(user.banned, false))
      : undefined,
  ].map((filter) => filter || undefined);
  const where = and(...filters);
  const order = query.sortDirection === "asc" ? asc : desc;

  const [rows, totals] = await Promise.all([
    db
      .select()
      .from(user)
      .where(where)
      // The id keeps the order stable, so nobody is skipped between pages.
      .orderBy(order(SORT_COLUMNS[query.sortBy]), asc(user.id))
      .limit(query.limit)
      .offset((query.page - 1) * query.limit),
    db.select({ total: count() }).from(user).where(where),
  ]);
  const total = totals[0]?.total ?? 0;
  if (rows.length === 0) return { users: [], total };

  // Only for the people on this page, not for the whole database.
  const ids = rows.map((row) => row.id);
  const [accounts, sessions] = await Promise.all([
    db
      .select({ userId: account.userId, providerId: account.providerId })
      .from(account)
      .where(inArray(account.userId, ids)),
    db
      .select({ userId: session.userId, last: max(session.createdAt) })
      .from(session)
      .where(inArray(session.userId, ids))
      .groupBy(session.userId),
  ]);
  const lastSignIn = new Map(sessions.map((row) => [row.userId, row.last]));

  return {
    total,
    users: rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      verified: row.emailVerified,
      role: row.role ?? undefined,
      banned: row.banned ?? false,
      banReason: row.banReason ?? "",
      banExpires: row.banExpires,
      accounts: accounts
        .filter((item) => item.userId === row.id)
        .map((item) => item.providerId),
      lastSignIn: lastSignIn.get(row.id) ?? null,
      createdAt: row.createdAt,
      avatarUrl: row.image ?? "",
    })),
  };
}
