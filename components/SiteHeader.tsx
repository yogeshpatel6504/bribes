import Link from "next/link";

export type NavKey = "record" | "private" | "rti" | "legal";

const LINKS: { key: NavKey; href: string; label: string }[] = [
  { key: "record", href: "/", label: "Public record" },
  { key: "private", href: "/file-privately", label: "File privately" },
  { key: "rti", href: "/rti", label: "File an RTI" },
  { key: "legal", href: "/legal-help", label: "Legal help" },
];

/** The wordmark is an h2, not an h1 — the page title owns the h1. */
export default function SiteHeader({
  current,
  strapline,
  action,
}: {
  current: NavKey;
  strapline: string;
  action?: React.ReactNode;
}) {
  return (
    <header>
      <div className="wrap bar">
        <div className="seal" aria-hidden="true">
          BR
        </div>
        <h2 className="wordmark">
          Bina Raseed<span>{strapline}</span>
        </h2>
        <div className="spacer" />
        {action}
      </div>
      <nav className="wrap menu" aria-label="Main">
        {LINKS.map((l) => (
          <Link key={l.key} href={l.href} className={l.key === current ? "on" : undefined}>
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
