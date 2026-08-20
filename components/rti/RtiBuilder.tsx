"use client";

import { useMemo, useRef, useState } from "react";
import { scrollTo } from "@/lib/motion";
import { DEPTS, STATES } from "@/lib/reference";
import {
  GROUP_LABELS,
  QUESTION_TEMPLATES,
  composeApplication,
  rtiRoute,
  type QuestionTemplate,
  type RtiContext,
} from "@/lib/rti";

const EMPTY = {
  state: "", dept: "", authority: "", officeAddress: "",
  service: "", applicationRef: "", applicationDate: "", amount: "",
  periodFrom: "", periodTo: "", background: "", custom: "",
  bpl: false, feeMode: "", feeAmount: "",
  applicantName: "", applicantAddress: "", applicantContact: "", place: "",
};

const GROUPS = ["status", "delay", "money", "pattern"] as const;

/* Nothing on this page is stored or sent. The RTI Act requires the applicant's
   name and address on the application itself, which is the one piece of
   personal information this site touches — so it never leaves the browser. */
export default function RtiBuilder() {
  const [f, setF] = useState(EMPTY);
  const [picked, setPicked] = useState<Set<string>>(new Set(["status", "received", "holder", "reasons"]));
  const [draft, setDraft] = useState<string | null>(null);
  const [copyLabel, setCopyLabel] = useState("Copy the application");
  const draftRef = useRef<HTMLDivElement>(null);

  const set = <K extends keyof typeof EMPTY>(key: K, value: (typeof EMPTY)[K]) =>
    setF((prev) => ({ ...prev, [key]: value }));

  const route = useMemo(() => rtiRoute(f.dept, f.state), [f.dept, f.state]);

  const context: RtiContext = {
    service: f.service,
    office: f.authority,
    applicationRef: f.applicationRef,
    applicationDate: f.applicationDate,
    amount: f.amount,
  };

  function build() {
    const chosen = QUESTION_TEMPLATES.filter((q) => picked.has(q.id)).map((q) => q.text(context));
    const custom = f.custom
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    setDraft(
      composeApplication({
        authority: f.authority,
        officeAddress: f.officeAddress,
        addressee: route.addressee,
        questions: [...chosen, ...custom],
        periodFrom: f.periodFrom,
        periodTo: f.periodTo,
        background: f.background,
        bpl: f.bpl,
        feeMode: f.feeMode,
        feeAmount: f.feeAmount,
        applicantName: f.applicantName,
        applicantAddress: f.applicantAddress,
        applicantContact: f.applicantContact,
        place: f.place,
      }),
    );
    requestAnimationFrame(() => scrollTo(draftRef.current));
  }

  function toggle(id: string) {
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const byGroup = (group: QuestionTemplate["group"]) => QUESTION_TEMPLATES.filter((q) => q.group === group);

  return (
    <>
      <section className="stub no-print">
        <h2>Build the application</h2>
        <p className="sub">Nothing here is stored or sent</p>

        <div className="warn">
          <strong>This is the one page that asks for your name.</strong> The RTI Act requires it — section 6(2) says
          you need give no reason for wanting the information, but an application with no name and address cannot be
          answered or appealed. It is used only to write the text below, in this browser. It is not saved and it does
          not reach this site.
        </div>

        {/* Every field is autoComplete off: a name and address typed on a shared
            machine should not come back as a suggestion for the next person. */}
        <form autoComplete="off" onSubmit={(e) => e.preventDefault()}>
          <h3>Which office</h3>
          <div className="grid">
            <div className="field">
              <label htmlFor="r-state">State or UT</label>
              <select id="r-state" value={f.state} onChange={(e) => set("state", e.target.value)}>
                <option value="">Choose a state</option>
                {STATES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="r-dept">Department</label>
              <select id="r-dept" value={f.dept} onChange={(e) => set("dept", e.target.value)}>
                <option value="">Choose a department</option>
                {DEPTS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
            <div className="field wide">
              <label htmlFor="r-authority">Name of the office, as it appears on its board</label>
              <input
                id="r-authority"
                placeholder="Office of the Sub-Registrar, Naranpura, Ahmedabad"
                autoComplete="off"
                value={f.authority}
                onChange={(e) => set("authority", e.target.value)}
              />
              <span className="hint">
                Name the office, never a person. An RTI is addressed to a post, and this site does not put an
                individual&rsquo;s name on anything.
              </span>
            </div>
            <div className="field wide">
              <label htmlFor="r-address">Postal address of that office</label>
              <textarea
                id="r-address"
                rows={3}
                placeholder={"Sub-Registrar office\nNaranpura\nAhmedabad 380013"}
                autoComplete="off"
                value={f.officeAddress}
                onChange={(e) => set("officeAddress", e.target.value)}
              />
            </div>
          </div>

          <h3 className="blue">What is stuck</h3>
          <div className="grid">
            <div className="field">
              <label htmlFor="r-service">What you applied for</label>
              <input
                id="r-service"
                placeholder="Registration of a flat"
                autoComplete="off"
                value={f.service}
                onChange={(e) => set("service", e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="r-ref">Your application or file number</label>
              <input
                id="r-ref"
                placeholder="Leave empty if you were not given one"
                autoComplete="off"
                value={f.applicationRef}
                onChange={(e) => set("applicationRef", e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="r-date">Date you applied</label>
              <input
                id="r-date"
                type="date"
                autoComplete="off"
                value={f.applicationDate}
                onChange={(e) => set("applicationDate", e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="r-amount">Amount you were asked for, if any</label>
              <input
                id="r-amount"
                type="number"
                min={0}
                step={1}
                placeholder="5000"
                autoComplete="off"
                value={f.amount}
                onChange={(e) => set("amount", e.target.value)}
              />
              <span className="hint">Used only to ask the office what the lawful fee is.</span>
            </div>
            <div className="field">
              <label htmlFor="r-from">Information from</label>
              <input
                id="r-from"
                type="date"
                autoComplete="off"
                value={f.periodFrom}
                onChange={(e) => set("periodFrom", e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="r-to">Information up to</label>
              <input
                id="r-to"
                type="date"
                autoComplete="off"
                value={f.periodTo}
                onChange={(e) => set("periodTo", e.target.value)}
              />
            </div>
            <div className="field wide">
              <label htmlFor="r-background">Background, if it helps the officer find the file</label>
              <textarea
                id="r-background"
                maxLength={600}
                placeholder="Applied at the counter on 3 March. Told twice to come back. No written objection given."
                autoComplete="off"
                value={f.background}
                onChange={(e) => set("background", e.target.value)}
              />
              <span className="hint">
                Keep it short and factual, and name no one. You are not required to give any reason for asking —
                this only helps the office locate the record. {f.background.length} / 600
              </span>
            </div>
          </div>

          <h3>What to ask for</h3>
          <p className="hint" style={{ marginBottom: 14 }}>
            An RTI gets you information that already exists on a record. It is not a complaint box and not a question
            box — &ldquo;why did nobody do their job&rdquo; can be refused, while &ldquo;the file notings and the
            dates&rdquo; cannot. Pick four or five. A short application is answered; a long one invites a refusal.
          </p>

          {GROUPS.map((group) => (
            <fieldset key={group} className="qpick">
              <legend>{GROUP_LABELS[group]}</legend>
              {byGroup(group).map((q) => (
                <label className="check" key={q.id}>
                  <input type="checkbox" checked={picked.has(q.id)} onChange={() => toggle(q.id)} />
                  <span>
                    {q.label}
                    <small>{q.text(context)}</small>
                  </span>
                </label>
              ))}
            </fieldset>
          ))}

          <div className="field wide" style={{ marginTop: 16 }}>
            <label htmlFor="r-custom">Anything else you want, one per line</label>
            <textarea
              id="r-custom"
              rows={3}
              placeholder={"Certified copy of the inspection report dated 12 April\nThe register entry showing my file was received"}
              autoComplete="off"
              value={f.custom}
              onChange={(e) => set("custom", e.target.value)}
            />
            <span className="hint">Ask for a document or a dated fact. Avoid &ldquo;why&rdquo; and &ldquo;who is responsible&rdquo;.</span>
          </div>

          <h3 className="blue">The fee</h3>
          <div className="grid">
            <div className="field wide">
              <label className="check">
                <input type="checkbox" checked={f.bpl} onChange={(e) => set("bpl", e.target.checked)} />
                <span>
                  I hold a Below Poverty Line card
                  <small>
                    Section 7(5) exempts a BPL applicant from the fee altogether. Enclose a copy of the card. You still
                    pay nothing for the copies you receive.
                  </small>
                </span>
              </label>
            </div>
            {f.bpl ? null : (
              <>
                <div className="field">
                  <label htmlFor="r-feeamount">Fee you are enclosing</label>
                  <input
                    id="r-feeamount"
                    placeholder="₹10"
                    autoComplete="off"
                    value={f.feeAmount}
                    onChange={(e) => set("feeAmount", e.target.value)}
                  />
                  <span className="hint">{route.fee}</span>
                </div>
                <div className="field">
                  <label htmlFor="r-feemode">How you are paying it</label>
                  <select id="r-feemode" value={f.feeMode} onChange={(e) => set("feeMode", e.target.value)}>
                    <option value="">Choose a mode</option>
                    {route.feeModes.map((m) => (
                      <option key={m.label} value={m.phrase}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}
          </div>

          <h3>You</h3>
          <div className="grid">
            <div className="field">
              <label htmlFor="r-name">Your name</label>
              <input
                id="r-name"
                placeholder="As you would sign it"
                autoComplete="off"
                value={f.applicantName}
                onChange={(e) => set("applicantName", e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="r-place">Place</label>
              <input
                id="r-place"
                placeholder="Ahmedabad"
                autoComplete="off"
                value={f.place}
                onChange={(e) => set("place", e.target.value)}
              />
            </div>
            <div className="field wide">
              <label htmlFor="r-addr">Your postal address</label>
              <textarea
                id="r-addr"
                rows={3}
                placeholder="Where the reply should be posted"
                autoComplete="off"
                value={f.applicantAddress}
                onChange={(e) => set("applicantAddress", e.target.value)}
              />
            </div>
            <div className="field wide">
              <label htmlFor="r-contact">Phone or email, if you want to add one</label>
              <input
                id="r-contact"
                placeholder="Optional — the postal address is what the Act requires"
                autoComplete="off"
                value={f.applicantContact}
                onChange={(e) => set("applicantContact", e.target.value)}
              />
            </div>
          </div>

          <div className="actions">
            <button className="btn" type="button" onClick={build}>
              Write my application
            </button>
            <button
              className="btn-ghost"
              type="button"
              onClick={() => {
                setF(EMPTY);
                setDraft(null);
              }}
            >
              Clear the form
            </button>
          </div>
        </form>
      </section>

      <div ref={draftRef}>
        {draft === null ? null : (
          <section className="stub">
            <h2>Your application</h2>
            <p className="sub">Check it, then print or copy it</p>
            <div className="warn no-print">
              Read it once before you send it. Anything in square brackets still needs filling in by hand. Keep a
              photocopy of the signed application and the fee receipt — the thirty days run from the date the office
              receives it, and you will need the date if you appeal.
            </div>

            <pre className="draft">{draft}</pre>

            <div className="actions no-print">
              <button
                className="btn"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(draft);
                    setCopyLabel("Copied");
                    setTimeout(() => setCopyLabel("Copy the application"), 1600);
                  } catch {
                    setCopyLabel("Select the text and copy it by hand");
                  }
                }}
              >
                {copyLabel}
              </button>
              <button className="btn-ghost" onClick={() => window.print()}>
                Print it
              </button>
            </div>
          </section>
        )}
      </div>
    </>
  );
}
