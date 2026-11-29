"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

// A header nav link that marks the current page with aria-current="page" (portfolio.md Layout:
// the current item shows the red slant underline). Static export prerenders each route, so the
// mark is in the HTML before any JS runs.
export function NavLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  const pathname = usePathname();
  const current = pathname === href || pathname === `${href}/`;
  return (
    <Link href={href} className={className} aria-current={current ? "page" : undefined}>
      {children}
    </Link>
  );
}
