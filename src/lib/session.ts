import { auth } from "@/lib/auth";
import { headers } from "next/headers";

/** Reads the session from the database. A cookie alone proves nothing. */
export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}
