"use client";

import type { ComponentProps } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { cn } from "@/lib/utils";

export function DocImage({ alt = "", className, ...props }: ComponentProps<"img">) {
  return (
    <Dialog.Root>
      <span className="my-2 block w-fit max-w-full overflow-hidden rounded-md ring-1 ring-(--rule)">
        <Dialog.Trigger
          aria-label={alt ? `Preview image: ${alt}` : "Preview image"}
          className="block cursor-zoom-in outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--focus-ring)"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            loading="lazy"
            decoding="async"
            alt={alt}
            className={cn("block h-auto max-w-full", className)}
            {...props}
          />
        </Dialog.Trigger>
      </span>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-70 bg-(--surface-backdrop) backdrop-blur-sm duration-150 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-70 -translate-x-1/2 -translate-y-1/2 outline-none duration-150 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95">
          <Dialog.Title className="sr-only">{alt || "Image preview"}</Dialog.Title>
          <Dialog.Close
            aria-label="Close preview"
            className="block cursor-zoom-out outline-none"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt={alt}
              src={props.src}
              className="block h-auto max-h-[90dvh] w-auto max-w-[95vw] rounded-md object-contain"
            />
          </Dialog.Close>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
