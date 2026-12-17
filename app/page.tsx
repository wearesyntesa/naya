import type { ReactNode } from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toMenuUser } from "@/lib/session-user";
import { auth } from "@/auth";

type ActionProps = {
  href: string;
  variant: "default" | "outline";
  external?: boolean;
  children: ReactNode;
};

const Action = ({ href, variant, external = false, children }: ActionProps) => (
  <Link
    href={href}
    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    className={cn(buttonVariants({ variant }), "h-9 px-4")}
  >
    {children}
  </Link>
);

const Actions = async () => {
  const session = await Promise.resolve(await auth());

  const isUserLoggedIn = !!toMenuUser(session);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Action href="/docs" variant="default">
        Read the docs
      </Action>
      {isUserLoggedIn && (
        <Action href="/keystatic" variant="outline" external>
          Write a new doc
        </Action>
      )}
    </div>
  );
};

const Container = ({ children }: { children: ReactNode }) => (
  <div className="mx-auto w-full max-w-(--measure) px-6">{children}</div>
);

export default function Home() {
  return (
    <div className="w-full bg-(--surface) text-(--ink)">
      <section className="pt-32 pb-20 sm:pt-40 sm:pb-24">
        <Container>
          <h1 className="text-[36px] leading-[1.18] font-[550] tracking-[-0.032em] text-(--ink-strong) text-balance">
            <Link
              href="https://syntesa.net/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Syntesa&apos;s
            </Link>{" "}
            labs documentation, in one place
          </h1>
          <p className="mt-5 text-[16px] leading-[1.65] tracking-[-0.008em] text-(--ink-secondary)">
            Write labs documentation, choose who can read it, and keep every
            change in Git.
          </p>
          <div className="mt-7">
            <Actions />
          </div>
          <p className="mt-5 text-[13.44px] leading-[1.65] tracking-[-0.008em] text-(--ink-muted)">
            Internal pages need a Syntesa sign-in. External pages open with a
            link.
          </p>
        </Container>
      </section>
    </div>
  );
}
