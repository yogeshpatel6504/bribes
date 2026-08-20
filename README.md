# Bina Raseed

A public record of bribes paid to government offices in India, plus a private
filing route and a legal-help route.

Read [`CLAUDE.md`](CLAUDE.md) before changing anything. The eight rules there are
not preferences — each one exists because breaking it ends the project.
[`BUILD-PLAN.md`](BUILD-PLAN.md) sequences the work.

## Running it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run lint
npm run typecheck
```

## What is here

Next.js App Router + TypeScript. The three prototypes in `prototypes/` have been
ported to React; they stay in the repo as the visual and behavioural reference.

```
app/
  page.tsx              public record
  file-privately/       private filing route
  rti/                  RTI application builder
  legal-help/           free legal aid, section 12 checker, panel referral
  globals.css           design tokens and the counterfoil
components/
  SiteHeader, Sheet, Lightbox, ImagePicker    shared
  record/ private/ rti/ legal/                per route
lib/
  reference.ts   states, departments, per-state ACB routing
  rti.ts         RTI routing, question templates, application text
  images.ts      client-side EXIF strip by canvas redraw
  codes.ts       CSPRNG case codes, no 0/O or 1/I
  localStore.ts  useSyncExternalStore over localStorage
```

Styling is plain CSS with custom properties rather than Tailwind. The design
system is bespoke — perforated counterfoil edges, outcome stamps, Courier
micro-labels — and translating it into utility classes would lose more than it
saved. Tokens live at the top of `app/globals.css`.

## What is prototype-only

These behaviours exist so the pages can be used and reviewed. None of them
survives the port to a database, and rule 8 in `CLAUDE.md` says why:

- **All data is in `localStorage`**, per browser and per device. Public reports,
  private filings and legal requests all sit in the same store — a real
  deployment needs the two separate Supabase projects described in `CLAUDE.md`.
- **Confirmation counts and fund totals are written from the browser.** They
  must be computed and written server-side.
- **New reports appear immediately.** They should land as `pending` and stay
  invisible until a moderator publishes them.
- **Pledges are demonstrations.** No payment is taken. Razorpay orders are
  created and verified server-side, and only a `verified` report can accept
  money.
- **No Turnstile and no rate limiting** on any write.
- **Nothing screens submissions for personal names**, which rule 1 requires at
  both submission and moderation.

`/rti` is the exception and stays as it is: it stores nothing at all, in the
prototype and in production alike. See below.

## The RTI route

`/rti` writes a Right to Information application for the reader to send
themselves. It explains the Act, works out whether the office is a central or a
state body and where the application therefore goes, offers question templates
grouped by what the reader is trying to find out, and composes the letter.

Two things about it are deliberate and must not change:

- **It stores nothing and sends nothing.** An RTI application legally requires
  the applicant's name and postal address — section 6(2) says no reason need be
  given, but a request nobody can reply to is worthless. That makes this the one
  page on the site that asks for a name, so the text is composed in the browser
  and never touches a server, a database or `localStorage`. Adding an autosave
  or a "we will file it for you" button breaks the promise on the page.
- **It does not file on anyone's behalf.** An RTI is made by a citizen in their
  own name. The page writes the letter, tells the reader where to send it, and
  stops there.

The application asks for the *designation and post* of the official holding a
file, never a name — consistent with rule 1, and the part that actually matters
for accountability.

## Carried over from the prototype review

Fixes applied during the port rather than reproduced as-is:

- Attachments read back from storage are validated against a `data:image/…`
  pattern and set as an `src` prop, never concatenated into markup.
- Every field on the private filing and legal help forms sets
  `autocomplete="off"`; both pages are written for a shared or borrowed device.
- Fonts are self-hosted through `next/font`, so no page makes a request to a
  third party.
- Smooth scrolling checks `prefers-reduced-motion`, which the CSS media query
  could not reach.
- One `<main>` per page, `<html lang>` set, and the wordmark demoted to `<h2>`
  so the page title owns the `<h1>`.
- City is normalised before it is compared or grouped.
- Report references are random rather than derived from the row count.
- RTI fee wording notes that states set their own; the Tele-Law fee claim now
  points the reader at tele-law.in instead of asserting a nominal fee.
