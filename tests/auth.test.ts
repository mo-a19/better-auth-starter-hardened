import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { NextRequest } from "next/server";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import * as schema from "@/db/schema";

// Real sign-in code on a real PostgreSQL engine; only the email is replaced.
const { mails } = vi.hoisted(() => ({ mails: [] as { text: string }[] }));
vi.mock("@/db", async () => ({
  db: drizzle(new PGlite(), { schema: await import("@/db/schema") }),
}));
vi.mock("@/lib/email", () => ({
  sendEmail: async (mail: { text: string }) => void mails.push(mail),
}));

const { db } = await import("@/db");
const { auth } = await import("@/lib/auth");
const { GET: listUsers } = await import("@/app/api/admin/users/route");
const { proxy } = await import("@/proxy");

const GOOD = "Correct1horse";
const origin = "http://localhost:3000";

const call = (path: string, body?: object, cookie = "") =>
  auth.handler(
    new Request(`${origin}/api/auth${path}`, {
      method: body ? "POST" : "GET",
      headers: { "content-type": "application/json", origin, cookie },
      body: body ? JSON.stringify(body) : undefined,
    }),
  );

async function addUser(email: string, role = "user", password = GOOD) {
  const res = await call("/sign-up/email", { name: "Test", email, password });
  expect(res.status).toBe(200);
  await db
    .update(schema.user)
    .set({ role, emailVerified: true })
    .where(eq(schema.user.email, email));
  const [row] = await db
    .select()
    .from(schema.user)
    .where(eq(schema.user.email, email));
  return row!;
}

async function signIn(email: string, password = GOOD) {
  const res = await call("/sign-in/email", { email, password });
  const cookie = res.headers
    .getSetCookie()
    .map((value) => value.split(";")[0])
    .join("; ");
  return { status: res.status, cookie };
}

const users = async (query: string, cookie = "") => {
  const res = await listUsers(
    new NextRequest(`${origin}/api/admin/users?${query}`, {
      headers: { cookie },
    }),
  );
  return { status: res.status, body: await res.json() };
};

beforeAll(async () => {
  await migrate(db as never, { migrationsFolder: "./drizzle" });
}, 60_000);
beforeEach(async () => {
  mails.length = 0;
  await db.delete(schema.user);
  await db.delete(schema.verification);
});

describe("accounts", () => {
  it("needs a confirmed email before the first login", async () => {
    await call("/sign-up/email", {
      name: "Sam",
      email: "sam@example.com",
      password: GOOD,
    });
    expect((await signIn("sam@example.com")).status).toBe(403);
    const link = mails[0]!.text.match(/http\S+/)![0];
    await auth.handler(new Request(link));
    expect((await signIn("sam@example.com")).status).toBe(200);
  });

  it.each(["alllowercase1", "NoNumberHere", "Ab1"])(
    "refuses the weak password %s on the server",
    async (password) => {
      const res = await call("/sign-up/email", {
        name: "Sam",
        email: "sam@example.com",
        password,
      });
      expect(res.status).toBe(400);
      expect(await db.select().from(schema.user)).toHaveLength(0);
    },
  );

  it("resets a password, once, and signs out other devices", async () => {
    await addUser("sam@example.com");
    const { cookie } = await signIn("sam@example.com");
    mails.length = 0;
    await call("/request-password-reset", {
      email: "sam@example.com",
      redirectTo: "/auth/reset-password",
    });
    const token = mails[0]!.text.match(/reset-password\/([^?]+)/)![1];

    const weak = { newPassword: "weakpassword", token };
    expect((await call("/reset-password", weak)).status).toBe(400);
    const good = { newPassword: "Another1horse", token };
    expect((await call("/reset-password", good)).status).toBe(200);
    expect((await call("/reset-password", good)).status).toBe(400);

    expect((await signIn("sam@example.com")).status).toBe(401);
    expect((await signIn("sam@example.com", "Another1horse")).status).toBe(200);
    expect(await (await call("/get-session", undefined, cookie)).json()).toBe(
      null,
    );
  });

  it("does not reveal who has an account", async () => {
    await addUser("sam@example.com");
    const body = { redirectTo: "/auth/reset-password" };
    const answers = await Promise.all(
      ["sam@example.com", "nobody@example.com"].map(async (email) => {
        const res = await call("/request-password-reset", { ...body, email });
        return [res.status, await res.json()];
      }),
    );
    expect(answers[0]).toEqual(answers[1]);
  });
});

describe("admin rules", () => {
  it("gives the user list only to admins", async () => {
    await addUser("sam@example.com");
    const { cookie } = await signIn("sam@example.com");
    expect((await users("")).status).toBe(401);
    expect((await users("", "better-auth.session_token=fake")).status).toBe(
      401,
    );
    expect((await users("", cookie)).status).toBe(403);
  });

  it("keeps the last admin", async () => {
    const boss = await addUser("boss@example.com", "admin");
    const { cookie } = await signIn("boss@example.com");
    const demote = { userId: boss.id, role: "user" };
    expect((await call("/admin/set-role", demote, cookie)).status).toBe(400);
    const update = { userId: boss.id, data: { role: "user" } };
    expect((await call("/admin/update-user", update, cookie)).status).toBe(400);

    await addUser("second@example.com", "admin");
    expect((await call("/admin/set-role", demote, cookie)).status).toBe(200);
  });

  it("does not let a normal user change roles", async () => {
    const sam = await addUser("sam@example.com");
    await addUser("boss@example.com", "admin");
    const { cookie } = await signIn("sam@example.com");
    const body = { userId: sam.id, role: "admin" };
    expect((await call("/admin/set-role", body, cookie)).status).toBe(403);
  });

  it("uses all filters together and survives strange values", async () => {
    await addUser("boss@example.com", "admin");
    const { cookie } = await signIn("boss@example.com");
    const banned = await addUser("a_b@example.com");
    await addUser("axb@example.com");
    await db
      .update(schema.user)
      .set({ banned: true })
      .where(eq(schema.user.id, banned.id));

    const both = await users("role=user&status=banned", cookie);
    expect(both.body.users.map((u: { email: string }) => u.email)).toEqual([
      "a_b@example.com",
    ]);
    // "_" must be a normal character, not a wildcard.
    expect((await users("email=a_b", cookie)).body.total).toBe(1);
    const odd = await users("page=-5&limit=999999&sortBy=password", cookie);
    expect(odd.status).toBe(200);
    expect(odd.body).toMatchObject({ page: 1, limit: 10, total: 3 });
    const [first] = (await users("email=boss", cookie)).body.users;
    expect(first.accounts).toEqual(["credential"]);
    expect(first.lastSignIn).not.toBeNull();
  });
});

describe("first check on every page", () => {
  const visit = (path: string, cookie = "") =>
    proxy(new NextRequest(`${origin}${path}`, { headers: { cookie } }));

  it("sends visitors to login and answers API calls with 401", () => {
    expect(visit("/dashboard").headers.get("location")).toContain(
      "/auth/login",
    );
    expect(visit("/api/admin/users").status).toBe(401);
  });
  it("does not lock people with an old cookie out of login", () => {
    const res = visit("/auth/login", "better-auth.session_token=old");
    expect(res.headers.get("location")).toBeNull();
  });
});
