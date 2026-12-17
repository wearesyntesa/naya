import Link from "next/link";
import { auth } from "@/auth";
import { toMenuUser } from "@/lib/session-user";
import { UserMenu } from "./user-menu";
import { ThemeToggle } from "./theme-toggle";

const navLinks = [
  { href: "/docs", label: "Docs" },
  { href: "/how-to-use", label: "How to use" },
];

export async function Topbar() {
  const user = toMenuUser(await auth());

  return (
    <header className="fixed top-0 left-0 z-50 h-14 w-full border-b border-(--rule) bg-(--surface-header) backdrop-blur-md">
      <div className="mx-auto h-full w-full max-w-(--measure) px-6">
        <div className="flex h-full items-center justify-between">
          <nav className="flex items-center gap-5">
            <Link
              href="/"
              className="text-[15px] leading-6 font-medium tracking-[-0.02em] text-(--ink-strong)"
            >
              naya.
            </Link>
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hidden text-[14.4px] leading-6 font-normal tracking-[-0.009em] text-(--ink-muted) transition-colors hover:text-(--ink-strong) sm:inline-flex"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <UserMenu user={user} />
          </div>
        </div>
      </div>
    </header>
  );
}
