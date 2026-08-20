# Bina Raseed — project memory

A public record of bribes paid to government offices in India, plus a private
filing route and a legal-help route. Modelled on ipaidabribe.com, which has
survived since 2010 by collecting **offices, not people**.

Prototypes live in `prototypes/` as three standalone HTML files. They are the
visual and behavioural reference. Read them before building the real app.

## Non-negotiable rules

These are not preferences. Each one exists because breaking it ends the project.

### 1. Never publish an individual's name
Reports name the office and department only — "Sub-Registrar office, Naranpura",
never a person. Naming an official exposes the platform to criminal defamation
(BNS §356) and gives the official a civil claim. Strip or flag names at
submission, and again at moderation. Never build a UI affordance that invites a
name.

### 2. Strip EXIF from every uploaded image, client-side, before upload
Redraw through a canvas and re-encode. A photo taken in a government office
carries that office's GPS coordinates and often the reporter's home. Server-side
stripping is too late — the original has already crossed the network.

### 3. Money is gated behind moderation
An unverified report cannot raise a rupee. The moment any anonymous post can
collect money, the site becomes a place to invent stories for cash, and one
exposed fake discredits every real report. `verified` is set by a human, never
by a rule.

### 4. No funds reach the reporter
Case funds pay for RTI fees, filing costs and lawyer time, spent by the
registered entity against receipts and published monthly against the reference
number. Money flowing to anonymous individuals is an untraceable payment
channel and destroys the anonymity, since anyone receiving money must be
identifiable.

### 5. Private filings live in a separate database
The public web server holds no credentials that can read the private store. One
SQL injection on the public listing must not expose the private queue. Separate
database, separate service account, separate deploy.

### 6. No lawyer marketplace
Rule 36 of the Bar Council of India Rules bars advocates from soliciting work
directly or indirectly. Courts have held that platforms listing lawyers by
category with rankings and search filtering amount to indirect solicitation, and
directed the BCI to complain against those platforms. So:
- No ratings, no rankings, no ordering except alphabetical
- Panel entries carry name, enrolment number, practice areas, languages only
- **Never take a share of any fee and never charge per referral** — fee-sharing
  with a non-advocate is separately prohibited, and per-referral commission
  makes the platform a digital tout
- A JustDial challenge is pending in the Supreme Court; the position may shift,
  but do not build ahead of it

### 7. Block foreign contributions
Accepting foreign money without FCRA registration is a criminal offence, and
anti-corruption is the sector where FCRA is enforced hardest. Geo-block at the
gateway, and check donor nationality rather than card country — an NRI's Indian
card is still a foreign contribution.

### 8. Never trust the client for money or counts
Razorpay orders created server-side, signature verified server-side, only then
credit the case. Confirmation counts and fund totals must never be writable from
the browser. The prototypes do write from the browser; that is prototype-only
and must not survive the port.

## Stack

- Next.js (App Router) + TypeScript
- Supabase Postgres for public data; a **second, separate** Supabase project for
  private filings and legal requests
- Supabase Storage for evidence, private bucket, signed URLs only
- Razorpay for payments (donations are a restricted category — entity docs, 12A
  and bank proof needed for approval; start that paperwork early)
- Cloudflare Turnstile on every public write
- Deploy on Vercel

## Data model (public DB)

```
reports        id, ref, state, city, area, dept, service, amount, month,
               delay, outcome, story, status(pending|published|removed),
               verified, goal, raised, same_count, created_at
confirmations  report_id, voter_hash, created_at   UNIQUE(report_id, voter_hash)
attachments    id, report_id, storage_path, created_at
ledger         id, report_id, direction(in|out), amount, note, receipt_url,
               created_at
```

`voter_hash` is a salted hash of IP + coarse device fingerprint, salt rotated
periodically. The unique constraint still stops double-voting; the raw
identifier is never recoverable. Rate-limit to a few per hour per source.

## Data model (private DB)

```
private_filings   code, state, city, area, dept, service, amount, month,
                  work_status, outcome, story, contact, call_when,
                  consent_stats, consent_acb, consent_lawyer, consent_press,
                  consent_publish, status, created_at
legal_requests    code, state, city, dept, language, need, pay_band, urgency,
                  case_ref, story, contact, call_when, status, created_at
```

Case codes: `PVT-XXXX-XXXX` and `LEG-XXXX-XXXX`, generated with a CSPRNG from
the alphabet `ABCDEFGHJKLMNPQRSTUVWXYZ23456789` — no 0/O or 1/I, because people
read these off scraps of paper. Codes are the only retrieval key; there are no
accounts. Say so plainly in the UI.

Consent is itemised, never blanket. Only "count in statistics" defaults to on.

## Design system

Carried over from the prototypes. The metaphor is that a bribe is money paid
with no receipt, so a report is drawn as a receipt counterfoil.

```
--paper #E3E9E2   --stub  #F7F9F4   --ink   #14231C
--muted #65786D   --stamp #B4232A   --seal  #1F3A6E   --line #C3CFC4
```

- Display: Bitter 700. Body: Karla. Data, labels, stamps: Courier Prime.
- Counterfoil: perforated left edge via repeating radial-gradient, dashed rule.
- The rubber stamp on each card encodes the outcome — "No receipt issued" for
  paid, blue "Refused, work blocked" and so on. It carries information; it is
  not decoration. Keep it that way.
- Uppercase Courier micro-labels at 11px / 1.4px tracking for every field label.

## Voice

Plain, active, no filler. Errors say what happened and what to do. Empty states
invite an action. Never sell, never reassure falsely. The audience is often
reading on a phone in a government corridor, in their second or third language.

Two lines that must not be softened:
- "Do not name any individual."
- "This code cannot be recovered. Write it down now."

## Legal content

`legal-help` and the per-report legal sheet carry statutory information:
Prevention of Corruption Act 1988 ss.7, 7A, 8, 13 and 17A; the s.8 proviso
protecting a coerced payer who reports within **seven days**; BNS §308 for
extortion; RTI Act 2005; state Right to Public Services Acts; Legal Services
Authorities Act 1987 s.12.

Verified helplines: NALSA **15100**, Tele-Law **14454**. Central departments
route to CVC and CPGRAMS, not state ACBs. Court staff route to the High Court
Registrar (Vigilance), not the police.

Re-verify every number and portal before each release, and keep the visible
"confirm on the official site" note. Have a lawyer read the legal pages once
before launch.

## The RTI route

`/rti` drafts a Right to Information application. It is the one page that asks
for a name, because section 6(2) of the RTI Act requires the applicant's name
and address on the application itself. Two constraints follow, and neither is
negotiable:

- **Nothing is stored and nothing is sent.** The application is composed in the
  browser and never reaches a server, a database or local storage. No autosave,
  no draft recovery, no "email it to me".
- **The site never files on anyone's behalf.** An RTI is made by a citizen in
  their own name; no agent can make it for them. The page writes the letter and
  says where to send it.

Ask for the designation and post of the official holding a file, never a name —
rule 1 applies to generated documents too, and the post is what matters for
accountability anyway.

## Definition of done for any feature

- Works on a 360px phone screen
- Keyboard reachable, visible focus, reduced motion respected
- No PII logged anywhere, including error logs and analytics
- Every public write behind rate limiting and Turnstile
- Moderation state cannot be changed from the client
