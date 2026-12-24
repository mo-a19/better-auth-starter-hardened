"use client";

import { type FormEvent, useState } from "react";
import { FormError, FormSuccess } from "@/components/ui/form-messages";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string }>();

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setPending(true);
    const { error } = await authClient.requestPasswordReset({
      email,
      redirectTo: "/auth/reset-password",
    });
    setPending(false);
    setMessage(
      error
        ? { ok: false, text: error.message || "Something went wrong." }
        : {
            ok: true,
            text: "If this address has an account, a link is on its way.",
          },
    );
  };

  return (
    <form onSubmit={onSubmit} className="flex w-full flex-col gap-5">
      <h1 className="text-lg font-semibold">Reset your password</h1>
      <FormSuccess message={message?.ok ? message.text : ""} />
      <FormError message={message && !message.ok ? message.text : ""} />
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Sending..." : "Send reset link"}
      </Button>
    </form>
  );
}
