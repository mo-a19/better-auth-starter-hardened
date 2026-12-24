import type { ReactNode } from "react";
import Link from "next/link";
import { GalleryVerticalEnd } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function AuthCard({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col items-center w-full max-w-md gap-6">
      <Link
        href="/"
        className="flex items-center gap-2 self-center font-medium"
      >
        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <GalleryVerticalEnd className="size-4" />
        </div>
        Better Auth Starter
      </Link>
      <Card className="w-full">
        <CardContent className="flex flex-col gap-4 pt-6">
          {children}
        </CardContent>
      </Card>
    </div>
  );
}
