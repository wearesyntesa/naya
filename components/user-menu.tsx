"use client";

import Link from "next/link";
import { Avatar } from "@base-ui/react/avatar";
import { Popover } from "@base-ui/react/popover";
import { ChevronsUpDown, LogOut } from "lucide-react";
import { signOut } from "next-auth/react";

import { buttonVariants } from "@/components/ui/button";
import type { MenuUser } from "@/lib/session-user";
import { cn } from "@/lib/utils";

type UserMenuProps = Readonly<{
  user: MenuUser | null;
  variant?: "row" | "avatar";
}>;

function initials(user: MenuUser) {
  const source = user.name || user.username || user.email || "?";
  return source.trim().slice(0, 2).toUpperCase();
}

function UserAvatar({
  user,
  className,
}: Readonly<{ user: MenuUser; className?: string }>) {
  return (
    <Avatar.Root
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-(--surface-active) text-xs font-medium text-(--ink-secondary) select-none",
        className,
      )}
    >
      {user.image && (
        <Avatar.Image
          src={user.image}
          alt={user.name || user.username || user.email || "User avatar"}
          className="size-full object-cover"
        />
      )}
      <Avatar.Fallback>{initials(user)}</Avatar.Fallback>
    </Avatar.Root>
  );
}

export function UserMenu({ user, variant = "avatar" }: UserMenuProps) {
  const isRow = variant === "row";

  if (!user) {
    return (
      <div className={cn("flex items-center gap-1", isRow && "w-full")}>
        <Link
          href="/api/auth/signin"
          className={cn(
            buttonVariants({ variant: "outline" }),
            isRow && "h-8 flex-1",
          )}
        >
          Log in
        </Link>
      </div>
    );
  }

  const label = user.name || user.username || user.email || "Account";

  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label="Account menu"
        className={cn(
          "flex items-center gap-2.5 rounded-md text-left outline-none transition-colors focus-visible:outline-2 focus-visible:outline-(--focus-ring)",
          isRow
            ? "h-12 w-full px-1.5 hover:bg-(--surface-hover) data-popup-open:bg-(--surface-hover)"
            : "rounded-full",
        )}
      >
        <UserAvatar user={user} className={isRow ? "mx-1" : "size-9"} />
        {isRow && (
          <>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block truncate text-[13.44px] font-medium text-(--ink)">
                {label}
              </span>
              {user.email && (
                <span className="block truncate text-xs text-(--ink-muted)">
                  {user.email}
                </span>
              )}
            </span>
            <ChevronsUpDown
              aria-hidden
              className="mr-1 size-3.5 shrink-0 text-muted-foreground"
            />
          </>
        )}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          side={isRow ? "top" : "bottom"}
          align={isRow ? "start" : "end"}
          sideOffset={8}
          className="z-60"
        >
          <Popover.Popup className="panel-float w-64 origin-(--transform-origin) rounded-lg p-1.5 text-popover-foreground outline-none motion-safe:transition-[opacity,scale] motion-safe:duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
            <div className="flex items-center gap-3 px-2 py-2">
              <UserAvatar user={user} className="size-10" />
              <div className="min-w-0 leading-tight">
                <p className="truncate text-[14.4px] font-medium leading-5 text-(--ink-strong)">{label}</p>
                {user.username && (
                  <p className="truncate text-xs text-muted-foreground">
                    @{user.username}
                  </p>
                )}
                {user.email && (
                  <p className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </p>
                )}
              </div>
            </div>
            <div className="my-1 h-px bg-border" />
            <button
              type="button"
              onClick={() => signOut({ redirectTo: "/" })}
              className="flex h-9 w-full items-center gap-2 rounded-md px-2 text-[13.44px] text-(--ink-secondary) outline-none transition-colors hover:bg-(--surface-hover) hover:text-(--ink) focus-visible:outline-2 focus-visible:outline-(--focus-ring)"
            >
              <LogOut aria-hidden className="size-4" />
              Sign out
            </button>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
