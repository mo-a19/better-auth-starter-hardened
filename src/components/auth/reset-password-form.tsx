"use client";

import { type FormEvent, useState } from "react";
import { FormError, FormSuccess } from "@/components/ui/form-messages";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { passwordSchema } from "@/lib/password";

export default function ResetPasswordForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string }>();

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const check = passwordSchema.safeParse(password);
    if (!check.success) {
      const text = check.error.issues[0]?.message ?? "Invalid password";
      setMessage({ ok: false, text });
      return;
    }
    setPending(true);
    const { error } = await authClient.resetPassword({
      newPassword: password,
      token,
    });
    setPending(false);
    setMessage(
      error
        ? { ok: false, text: error.message || "Something went wrong." }
        : { ok: true, text: "Password changed. You can sign in now." },
    );
  };

  return (
    <form onSubmit={onSubmit} className="flex w-full flex-col gap-5">
      <h1 className="text-lg font-semibold">Choose a new password</h1>
      <FormSuccess message={message?.ok ? message.text : ""} />
      <FormError message={message && !message.ok ? message.text : ""} />
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">New password</Label>
        <Input
          id="password"
          type="password"
          required
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </div>
      <Button type="submit" disabled={pending || message?.ok}>
        {pending ? "Saving..." : "Save password"}
      </Button>
    </form>
  );
}
