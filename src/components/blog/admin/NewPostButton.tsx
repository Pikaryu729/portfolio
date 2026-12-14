"use client";

import { useFormStatus } from "react-dom";
import { Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

// Disabled while the draft is created, so a double click makes one post.
export function NewPostButton() {
  const { pending } = useFormStatus();
  return (
    <Button
      size="sm"
      disabled={pending}
      className="rounded-full bg-foreground px-4 text-background hover:bg-foreground/85"
    >
      {pending ? <Loader2 className="animate-spin" /> : <Plus />} New post
    </Button>
  );
}
