// Makes an existing account an admin: pnpm make-admin you@example.com
import { config } from "dotenv";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { user } from "../src/db/schema";

config({ path: [".env.local", ".env"], quiet: true });

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email) throw new Error("Usage: pnpm make-admin you@example.com");
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");

  const db = drizzle(process.env.DATABASE_URL);
  const rows = await db
    .update(user)
    .set({ role: "admin" })
    .where(eq(user.email, email))
    .returning({ email: user.email });
  await db.$client.end();
  if (rows.length === 0) throw new Error(`No account uses ${email}`);
  console.info(`${email} is now an admin.`);
}

main().catch((error: Error) => {
  console.error(error.message);
  process.exitCode = 1;
});
