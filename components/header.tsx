"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { mainNav } from "@/lib/site";
import { useMe } from "./viewer";

export function Header() {
  const path = usePathname();
  const me = useMe();
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => { if (menu.current) menu.current.open = false; }, [path]);
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape" && menu.current?.open) {
        menu.current.open = false;
        menu.current.querySelector("summary")?.focus();
      }
    };
    addEventListener("keydown", close);
    return () => removeEventListener("keydown", close);
  }, []);
  const current = (href: string) => (path === href || path.startsWith(`${href}/`) ? "page" as const : undefined);
  const account = me ? { href: me.admin ? "/admin" : "/account", label: me.admin ? "Inbox" : "My account" } : { href: "/login", label: "Sign in" };
  return (
    <header className="header">
      <a className="skip" href="#main">Skip to content</a>
      <div className="wrap">
        <Link className="logo" href="/" prefetch={false} aria-label="Luxpackers home">
          <img src="/brand/logo-light.png" width={480} height={204} alt="Luxpackers" />
        </Link>
        <nav className="nav" aria-label="Main">
          {mainNav.map((item) => <Link key={item.href} href={item.href} aria-current={current(item.href)}>{item.label}</Link>)}
        </nav>
        <div className="side">
          <Link className="signin" href={account.href} prefetch={false}>{account.label}</Link>
          <details className="menu" ref={menu}>
            <summary>Menu</summary>
            <nav aria-label="Mobile">
              {mainNav.map((item) => <Link key={item.href} href={item.href} aria-current={current(item.href)}>{item.label}</Link>)}
              <Link href="/about">About</Link>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
