# Build plan

Work through these in order. Each is one Claude Code session — small enough to
review before moving on. Read `CLAUDE.md` first; the rules there override
anything here.

## Setup, once

```bash
mkdir bina-raseed && cd bina-raseed
git init
mkdir prototypes
# copy bina-raseed.html, file-privately.html, legal-help.html into prototypes/
# copy CLAUDE.md and BUILD-PLAN.md into the root
git add -A && git commit -m "Prototypes and project memory"
claude
```

Commit after every task. It is the only way to undo an agent that went the
wrong direction.

---

## 1. Scaffold and design system

> Read CLAUDE.md and the three files in prototypes/. Scaffold a Next.js App
> Router project in TypeScript with Tailwind. Port the design tokens, the
> counterfoil card and the three-item nav from the prototypes into shared
> components. Static content only, no database yet. Match the prototypes
> closely — the receipt metaphor is the whole visual identity.

## 2. Public reports, read path

> Add the public Supabase project and the `reports` table from CLAUDE.md. Seed
> with the eight sample reports from prototypes/bina-raseed.html, marked as
> samples. Build the listing page with the state → city → area → department
> filters and the four sort orders. Server components, no client fetching of
> the whole table.

## 3. Public reports, write path

> Build the submission form. Cloudflare Turnstile, rate limiting, server-side
> validation. New reports land as `pending` and do not appear publicly. Strip
> EXIF client-side by canvas redraw before upload, max three images, upload to
> a Supabase Storage bucket. Reject video with the message from the prototype.

## 4. Moderation queue

> Build an authenticated moderation route. A moderator can publish, remove, or
> mark a report verified. Verification is what opens the case fund, so it must
> be a separate deliberate action from publishing. Log who did what and when.
> No moderation state may be settable from the public client.

## 5. Confirmations

> Add the `confirmations` table with UNIQUE(report_id, voter_hash). voter_hash
> is a salted hash of IP plus coarse device fingerprint, salt in an env var and
> rotatable. Rate limit. Wire the "Same here" button and the "Most people
> affected" sort. The count must be computed server-side.

## 6. Private filings — separate project

> Create a second Supabase project. The public app's service role key must not
> be able to read it. Build the private filing page from
> prototypes/file-privately.html: itemised consent, case code, status lookup,
> withdraw. Add the quick-exit button. Encrypt story and contact at rest.

## 7. Legal help

> Build the legal-help page from the prototype: free-aid routes, the section 12
> eligibility checker, the referral request form with LEG- codes. Port the
> per-report legal sheet with its state and department routing table. No lawyer
> listings, no ratings, no ordering except alphabetical — see rule 6.

## 8. Case funds — last, and only when the entity exists

Do not start this until the trust or Section 8 company is registered, 12A is
filed, and Razorpay has approved the account.

> Add the `ledger` table and Razorpay. Order created server-side, signature
> verified server-side, ledger row written in the same transaction that credits
> the case. Only `verified` reports can accept money. Block non-Indian cards and
> capture donor nationality. Build the public ledger page showing money in,
> money out and receipts per reference number.

---

## Useful in-session commands

- `/init` — have Claude Code read the repo and extend CLAUDE.md
- `/clear` — between tasks, so old context stops bleeding in
- `#` at the start of a message — writes that line into CLAUDE.md as a durable
  rule, good for corrections you do not want to repeat

## Two habits worth keeping

Ask for a plan before code on anything touching money, moderation or the
private store: *"Plan this first, do not write code yet."* Review the plan, then
approve.

When Claude Code proposes something that breaks a rule in CLAUDE.md, say which
rule and why rather than just rejecting it. It will hold the line better for the
rest of the session.
