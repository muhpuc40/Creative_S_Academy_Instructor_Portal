"use client";

import { useState } from "react";
import { CheckIcon, ShareIcon } from "@/components/ui/Icons";
import { Button } from "@/components/ui/Button";

/** Opens the device's own share sheet (WhatsApp, Facebook, copy...). A browser without one copies the link instead. */
export function ShareButton({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title, text: `Learn ${title} at Creative S Academy!`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // closed the share sheet, or the browser refused: nothing to do
    }
  };

  return (
    <Button size="sm" onClick={share} className="w-full gap-2">
      {copied ? <CheckIcon className="size-4" /> : <ShareIcon className="size-4" />}
      {copied ? "Link copied" : "Share"}
    </Button>
  );
}
