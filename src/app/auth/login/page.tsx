import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import LoginForm from "@/components/auth/login-form";
import { SocialButtons } from "@/components/auth/social-buttons";
import { enabledProviders } from "@/lib/providers";

const linkStyle = "text-primary underline hover:no-underline font-medium";

export default function LoginPage() {
  return (
    <AuthCard>
      <LoginForm />
      <Link href="/auth/forgot-password" className={`${linkStyle} text-sm`}>
        Forgot your password?
      </Link>
      <SocialButtons providers={enabledProviders} />
      <div className="text-center text-sm mt-4">
        Not registered?{" "}
        <Link href="/auth/register" className={linkStyle}>
          Create an account
        </Link>
      </div>
    </AuthCard>
  );
}
