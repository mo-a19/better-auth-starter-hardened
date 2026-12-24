import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import ResetPasswordForm from "@/components/auth/reset-password-form";

// The address holds a secret token, so do not send it to other websites.
export const metadata: Metadata = { referrer: "no-referrer" };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const { token } = await searchParams;
  return (
    <AuthCard>
      {typeof token === "string" && token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <p>
          This link is wrong or too old.{" "}
          <Link href="/auth/forgot-password" className="underline">
            Ask for a new one
          </Link>
        </p>
      )}
      <Link href="/auth/login" className="text-center text-sm underline">
        Back to login
      </Link>
    </AuthCard>
  );
}
