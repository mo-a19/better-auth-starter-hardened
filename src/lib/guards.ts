import { db } from "@/db";
import { user } from "@/db/schema";
import { passwordSchema } from "@/lib/password";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { and, eq, isNull, ne, or } from "drizzle-orm";

/** Where each endpoint carries a new password. */
const PASSWORD_FIELDS: Record<string, string> = {
  "/sign-up/email": "password",
  "/reset-password": "newPassword",
  "/change-password": "newPassword",
  "/admin/create-user": "password",
  "/admin/set-user-password": "newPassword",
};

const includesAdmin = (role: unknown) =>
  (Array.isArray(role) ? role : String(role ?? "").split(",")).includes(
    "admin",
  );

function removesAdmin(path: string, body: Record<string, unknown>) {
  if (path === "/admin/remove-user" || path === "/admin/ban-user") return true;
  if (path === "/admin/set-role") return !includesAdmin(body.role);
  if (path === "/admin/update-user") {
    const data = (body.data ?? {}) as Record<string, unknown>;
    return (
      ("role" in data && !includesAdmin(data.role)) || data.banned === true
    );
  }
  return false;
}

async function isLastAdmin(userId: string) {
  const [target] = await db
    .select({ role: user.role })
    .from(user)
    .where(eq(user.id, userId));
  if (target?.role !== "admin") return false;

  const others = await db
    .select({ id: user.id })
    .from(user)
    .where(
      and(
        eq(user.role, "admin"),
        ne(user.id, userId),
        or(isNull(user.banned), eq(user.banned, false)),
      ),
    )
    .limit(1);
  return others.length === 0;
}

/** Rules that must hold however the request arrives, not only in the forms. */
export const guardRequests = createAuthMiddleware(async (ctx) => {
  const body = (ctx.body ?? {}) as Record<string, unknown>;

  const field = PASSWORD_FIELDS[ctx.path];
  if (field && body[field] !== undefined) {
    const result = passwordSchema.safeParse(body[field]);
    if (!result.success) {
      throw new APIError("BAD_REQUEST", {
        message: result.error.issues[0]?.message ?? "Invalid password",
      });
    }
  }

  if (
    typeof body.userId === "string" &&
    removesAdmin(ctx.path, body) &&
    (await isLastAdmin(body.userId))
  ) {
    throw new APIError("BAD_REQUEST", {
      message: "This is the last active admin. Make someone else admin first.",
    });
  }
});
