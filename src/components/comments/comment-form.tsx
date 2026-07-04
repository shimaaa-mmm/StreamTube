"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function CommentForm({
  onSubmit,
  placeholder = "Add a comment…",
  autoFocus = false,
  onCancel,
}: {
  onSubmit: (content: string) => Promise<void> | void;
  placeholder?: string;
  autoFocus?: boolean;
  onCancel?: () => void;
}) {
  const { data: session } = useSession();
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!session?.user) {
    return (
      <p className="text-sm text-muted-foreground">
        Sign in to leave a comment.
      </p>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim() || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await onSubmit(content.trim());
      setContent("");
      onCancel?.();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-3">
      <Avatar className="size-9 shrink-0">
        <AvatarImage src={session.user.image ?? undefined} />
        <AvatarFallback>{session.user.name?.[0]?.toUpperCase() ?? "U"}</AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          className="min-h-9 resize-none border-x-0 border-t-0 border-b border-border px-0 focus-visible:ring-0"
        />
        <div className="mt-2 flex justify-end gap-2">
          {onCancel && (
            <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit" size="sm" disabled={!content.trim() || isSubmitting}>
            Comment
          </Button>
        </div>
      </div>
    </form>
  );
}
