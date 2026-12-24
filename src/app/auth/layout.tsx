import { DEFAULT_LOGIN_REDIRECT } from "@/lib/config";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  if (await getSession()) redirect(DEFAULT_LOGIN_REDIRECT);
  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-100 px-4 dark:bg-neutral-950">
      {children}
    </div>
  );
}
