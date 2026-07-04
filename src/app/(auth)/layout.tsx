import Link from "next/link";
import { Video } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-background px-4">
      <Link href="/" className="flex items-center gap-2">
        <div className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <Video className="size-5 fill-current" />
        </div>
        <span className="text-xl font-semibold tracking-tight">StreamTube</span>
      </Link>
      {children}
    </div>
  );
}
