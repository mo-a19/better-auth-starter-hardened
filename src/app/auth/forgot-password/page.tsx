import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import ForgotPasswordForm from "@/components/auth/forgot-password-form";

export default function ForgotPasswordPage() {
  return (
    <AuthCard>
      <ForgotPasswordForm />
      <Link href="/auth/login" className="text-center text-sm underline">
        Back to login
      </Link>
    </AuthCard>
  );
}
