"use client";

import { Button } from "@/components/ui/button";
import { GithubIcon, GoogleIcon } from "@/components/ui/icons";
import { signInWithGithub, signInWithGoogle } from "@/lib/auth-client";

export function SocialButtons({
  providers,
}: {
  providers: ("github" | "google")[];
}) {
  if (providers.length === 0) return null;
  return (
    <>
      <div className="flex items-center my-2">
        <div className="flex-1 h-px bg-muted-foreground/30" />
        <span className="mx-3 text-muted-foreground text-xs font-medium">
          OR
        </span>
        <div className="flex-1 h-px bg-muted-foreground/30" />
      </div>
      <div className="flex flex-row gap-2 w-full">
        {providers.includes("google") && (
          <Button
            variant="outline"
            className="flex-1"
            type="button"
            onClick={signInWithGoogle}
          >
            <GoogleIcon className="mr-2" />
            Google
          </Button>
        )}
        {providers.includes("github") && (
          <Button
            variant="outline"
            className="flex-1"
            type="button"
            onClick={signInWithGithub}
          >
            <GithubIcon className="mr-2" />
            GitHub
          </Button>
        )}
      </div>
    </>
  );
}
