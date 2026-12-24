import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import RegisterForm from "@/components/auth/register-form";
import { SocialButtons } from "@/components/auth/social-buttons";
import { enabledProviders } from "@/lib/providers";

const linkStyle = "text-primary underline hover:no-underline font-medium";

export default function RegisterPage() {
  return (
    <AuthCard>
      <RegisterForm />
      <SocialButtons providers={enabledProviders} />
      <div className="text-center text-sm mt-4">
        Already have an account?{" "}
        <Link href="/auth/login" className={linkStyle}>
          Login
        </Link>
      </div>
    </AuthCard>
  );
}
