"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import EligibilityChecker from "./EligibilityChecker";
import { legalCode } from "@/lib/codes";
import { dayLabel, normaliseCity } from "@/lib/format";
import { scrollTo } from "@/lib/motion";
import { DEPTS, STATES } from "@/lib/reference";
import { useLocalStore } from "@/lib/localStore";
import { legalRequestsStore } from "@/lib/stores";
import type { LegalRequest } from "@/lib/types";

const NEEDS: Record<string, string> = {
  advice: "Advice on options",
  rti: "RTI or appeal",
  complaint: "Complaint to ACB or vigilance",
  defend: "Defending against action",
  court: "Case already in court",
};

const PAY: Record<string, string> = {
  aid: "Thinks they qualify for free aid",
  small: "Small fixed fee",
  normal: "Normal fees",
  unsure: "Not sure yet",
};

const EMPTY = {
  state: "", city: "", dept: "", lang: "", need: "advice", pay: "aid",
  urgency: "normal", caseRef: "", story: "", contact: "", callWhen: "",
};

export default function LegalHelpPage() {
  const [stored, setStored] = useLocalStore(legalRequestsStore);
  const requests = useMemo(() => stored ?? [], [stored]);
  const [f, setF] = useState(EMPTY);
  const [agree, setAgree] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState<{ record: LegalRequest; saved: boolean } | null>(null);
  const [copyLabel, setCopyLabel] = useState("Copy the code");
  const [lookupCode, setLookupCode] = useState("");
  const [lookup, setLookup] = useState<LegalRequest | null | undefined>(undefined);

  const formRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  const set = <K extends keyof typeof EMPTY>(key: K, value: (typeof EMPTY)[K]) =>
    setF((prev) => ({ ...prev, [key]: value }));

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const state = f.state.trim();
    const city = normaliseCity(f.city);
    if (!state || !city) {
      setErr("Fill in the state and city, so the request reaches an advocate who practises there.");
      return;
    }
    if (!f.story.trim()) {
      setErr("Describe the problem. An advocate cannot act on an empty request.");
      return;
    }
    if (!f.contact.trim()) {
      setErr("A phone number or email is required here — unlike a report, a referral needs somebody to call.");
      return;
    }
    if (!agree) {
      setErr("Tick the last box to confirm you understand what this referral is.");
      return;
    }
    setErr("");

    const record: LegalRequest = {
      code: legalCode(),
      state,
      city,
      dept: f.dept,
      lang: f.lang.trim(),
      need: f.need,
      pay: f.pay,
      urgency: f.urgency,
      caseRef: f.caseRef.trim(),
      story: f.story.trim(),
      contact: f.contact.trim(),
      callWhen: f.callWhen.trim(),
      status: "With the panel",
      ts: Date.now(),
    };

    const saved = setStored([...requests, record]);
    setF(EMPTY);
    setAgree(false);
    setDone({ record, saved });
    requestAnimationFrame(() => scrollTo(doneRef.current));
  }

  return (
    <div className="page page-legal">
      <SiteHeader current="legal" strapline="Legal help" />

      <main className="wrap">
        <section className="hero">
          <p className="eyebrow">Free aid first · Paid help second</p>
          <h1>
            Most people here <em>do not need to pay a lawyer</em>.
          </h1>
          <p className="lead">
            India runs a free legal aid system that almost nobody uses, because almost nobody knows it exists. Start
            there. If it does not cover you, this page will pass your request to an advocate on our panel.
          </p>
        </section>

        <section className="stub">
          <h2>Free legal aid, paid for by the state</h2>
          <p className="sub">Legal Services Authorities Act, 1987</p>

          <div className="call">
            <span className="num">15100</span>
            <div>
              <strong>NALSA legal aid helpline</strong>
              Toll free, in your own language. You are put through to the legal services authority for your district,
              and can speak to a panel lawyer.
              <small>National Legal Services Authority · nalsa.gov.in</small>
            </div>
          </div>

          <div className="call">
            <span className="num blue">14454</span>
            <div>
              <strong>Tele-Law, for advice before a case starts</strong>
              Advice by phone or video with a panel lawyer, also available at any Common Service Centre and through the
              Tele-Law app. Confirm the current fee position on tele-law.in — the scheme has been free of cost to
              citizens in recent years.
              <small>Department of Justice · tele-law.in</small>
            </div>
          </div>

          <h3>Where to walk in</h3>
          <p>
            Every district court has a <strong>District Legal Services Authority</strong> with a front office, and most
            taluka courts have a committee. High Courts have their own legal services committee. You can apply in
            person, by post, or through the NALSA portal, and there is no fee for the application itself.
          </p>

          <h3 className="blue">What free aid actually covers</h3>
          <p>
            Not just a courtroom lawyer. It includes advice on a legal problem, drafting, and help claiming benefits
            under government schemes — which is often exactly what a stuck file needs. You can apply at any stage, even
            at appeal, and you can ask for a particular lawyer.
          </p>
        </section>

        <EligibilityChecker />

        <section className="stub">
          <h2>Hire an advocate through us</h2>
          <p className="sub">No listings, no ratings, no commission</p>

          <div className="warn blue">
            <strong>Why there is no list of lawyers on this page.</strong> Under Rule 36 of the Bar Council of India
            Rules, an advocate may not solicit work or advertise, directly or indirectly. Courts have held that
            platforms which list lawyers in categories, rank them and let users filter and pick amount to indirect
            solicitation — and the platforms themselves have been pulled into those proceedings. So this site does not
            run a lawyer marketplace. It takes your request and passes it to a panel advocate, and it takes no share of
            any fee.
          </div>

          <h3>How a referral works here</h3>
          <ul>
            <li>You describe the problem below and say what you can afford.</li>
            <li>
              The request goes to advocates who have joined our panel for anti-corruption and public-services matters.
            </li>
            <li>
              One of them contacts you directly. Any fee is agreed between you and that advocate, in writing, before
              work starts.
            </li>
            <li>This site is not a party to that agreement, takes no commission, and cannot promise any outcome.</li>
          </ul>

          <h3 className="blue">The panel</h3>
          <div className="empty-panel">
            <strong>No advocates are on the panel yet.</strong> Advocates who want to join can write to the address in
            the footer with their enrolment number and State Bar Council. Panel members are listed only by name,
            enrolment number, areas of practice and languages — the information Rule 36 permits after the 2008
            amendment — with no ratings, no rankings and no ordering by anything but the alphabet.
          </div>
        </section>

        <div ref={formRef}>
          {done ? null : (
            <section className="stub">
              <p className="demo-flag">Prototype — stored only in this browser, on this device</p>
              <h2>Ask for legal help</h2>
              <p className="sub">Free aid or panel advocate</p>

              <form onSubmit={submit} noValidate autoComplete="off">
                <div className="grid">
                  <div className="field">
                    <label htmlFor="l-state">
                      State or UT <span className="req">*</span>
                    </label>
                    <select id="l-state" value={f.state} onChange={(e) => set("state", e.target.value)}>
                      <option value="">Choose a state</option>
                      {STATES.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label htmlFor="l-city">
                      City or town <span className="req">*</span>
                    </label>
                    <input
                      id="l-city"
                      placeholder="Ahmedabad"
                      autoComplete="off"
                      value={f.city}
                      onChange={(e) => set("city", e.target.value)}
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="l-dept">Which department is involved?</label>
                    <select id="l-dept" value={f.dept} onChange={(e) => set("dept", e.target.value)}>
                      <option value="">Not sure or not listed</option>
                      {DEPTS.map((d) => (
                        <option key={d}>{d}</option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label htmlFor="l-lang">Language you are comfortable in</label>
                    <input
                      id="l-lang"
                      placeholder="Gujarati, Hindi"
                      autoComplete="off"
                      value={f.lang}
                      onChange={(e) => set("lang", e.target.value)}
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="l-need">
                      What do you need <span className="req">*</span>
                    </label>
                    <select id="l-need" value={f.need} onChange={(e) => set("need", e.target.value)}>
                      <option value="advice">Advice on what my options are</option>
                      <option value="rti">Help filing an RTI or an appeal</option>
                      <option value="complaint">Help making a complaint to the ACB or vigilance</option>
                      <option value="defend">I am facing action and need to defend myself</option>
                      <option value="court">A case is already in court</option>
                    </select>
                  </div>

                  <div className="field">
                    <label htmlFor="l-pay">
                      What you can afford <span className="req">*</span>
                    </label>
                    <select id="l-pay" value={f.pay} onChange={(e) => set("pay", e.target.value)}>
                      <option value="aid">I think I qualify for free legal aid</option>
                      <option value="small">I can pay a small fixed fee</option>
                      <option value="normal">I can pay normal professional fees</option>
                      <option value="unsure">I do not know yet</option>
                    </select>
                  </div>

                  <div className="field">
                    <label htmlFor="l-urgency">How urgent</label>
                    <select id="l-urgency" value={f.urgency} onChange={(e) => set("urgency", e.target.value)}>
                      <option value="normal">No deadline yet</option>
                      <option value="weeks">Something is due in a few weeks</option>
                      <option value="days">There is a deadline within days</option>
                    </select>
                  </div>

                  <div className="field">
                    <label htmlFor="l-case">Case code, if you filed one here</label>
                    <input
                      id="l-case"
                      placeholder="BR-2026-000101 or PVT-7K3M-2QX9"
                      autoComplete="off"
                      value={f.caseRef}
                      onChange={(e) => set("caseRef", e.target.value)}
                    />
                    <span className="hint">Lets the advocate read the report without you retyping it.</span>
                  </div>

                  <div className="field wide">
                    <label htmlFor="l-story">
                      What is the problem <span className="req">*</span>
                    </label>
                    <textarea
                      id="l-story"
                      maxLength={1500}
                      autoComplete="off"
                      placeholder="What you needed from the office, what was asked of you, what has happened since, and what you want to achieve."
                      value={f.story}
                      onChange={(e) => set("story", e.target.value)}
                    />
                    <span className="hint">{f.story.length} / 1500</span>
                  </div>

                  <div className="field wide">
                    <fieldset>
                      <legend>How to reach you</legend>
                      <div className="grid">
                        <div className="field">
                          <label htmlFor="l-contact">
                            Phone or email <span className="req">*</span>
                          </label>
                          <input
                            id="l-contact"
                            placeholder="Required — an advocate cannot call an anonymous request"
                            autoComplete="off"
                            value={f.contact}
                            onChange={(e) => set("contact", e.target.value)}
                          />
                        </div>
                        <div className="field">
                          <label htmlFor="l-when">Safe time to call</label>
                          <input
                            id="l-when"
                            placeholder="Weekdays after 7pm"
                            autoComplete="off"
                            value={f.callWhen}
                            onChange={(e) => set("callWhen", e.target.value)}
                          />
                        </div>
                      </div>
                    </fieldset>
                  </div>

                  <div className="field wide">
                    <label className="check">
                      <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                      <span>
                        I understand this site is not a law firm, gives no legal advice itself, takes no share of any
                        fee, and that any engagement is between me and the advocate.
                      </span>
                    </label>
                  </div>
                </div>

                <div className="actions">
                  <button className="btn" type="submit">
                    Send the request
                  </button>
                  <span className="error" role="alert">
                    {err}
                  </span>
                </div>
              </form>
            </section>
          )}
        </div>

        <div ref={doneRef}>
          {done ? (
            <section className="stub">
              <h2>Sent. Keep this code.</h2>
              <p className="sub">Your reference for this request</p>
              <div className="code">{done.record.code}</div>
              <div className="warn">This code cannot be recovered. Write it down now.</div>
              <p>
                Sent on {dayLabel(done.record.ts)}.{" "}
                {done.record.pay === "aid" ? (
                  <>
                    You said you may qualify for free aid — do not wait for us. Call <strong>15100</strong> today as
                    well, because the legal services authority can act faster than a panel referral.
                  </>
                ) : (
                  <>
                    An advocate on the panel will contact you on what you gave. Agree any fee in writing before work
                    begins.
                  </>
                )}
                {done.saved ? null : (
                  <>
                    {" "}
                    <strong>It could not be saved, so it will disappear when you close this page.</strong>
                  </>
                )}
              </p>
              <div className="actions">
                <button
                  className="btn-ghost"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(done.record.code);
                      setCopyLabel("Copied");
                      setTimeout(() => setCopyLabel("Copy the code"), 1600);
                    } catch {
                      setCopyLabel("Copy it by hand");
                    }
                  }}
                >
                  {copyLabel}
                </button>
                <button
                  className="btn-ghost"
                  onClick={() => {
                    setDone(null);
                    setCopyLabel("Copy the code");
                    requestAnimationFrame(() => scrollTo(formRef.current));
                  }}
                >
                  Send another request
                </button>
              </div>
            </section>
          ) : null}
        </div>

        <section className="stub">
          <h2>Check a request you sent</h2>
          <p className="sub">Enter the code you were given</p>
          <div className="lookup">
            <div className="field">
              <label htmlFor="ql-code">Request code</label>
              <input
                id="ql-code"
                placeholder="LEG-4T8P-K2WQ"
                autoComplete="off"
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value)}
              />
            </div>
            <button
              className="btn"
              onClick={() => setLookup(requests.find((r) => r.code === lookupCode.trim().toUpperCase()) ?? null)}
            >
              Look it up
            </button>
          </div>

          {lookup === undefined ? null : (
            <div className="result">
              {lookup ? (
                <dl>
                  <dt>Code</dt><dd>{lookup.code}</dd>
                  <dt>Status</dt><dd>{lookup.status}</dd>
                  <dt>Sent</dt><dd>{dayLabel(lookup.ts)}</dd>
                  <dt>Place</dt><dd>{lookup.city}, {lookup.state}</dd>
                  <dt>Needs</dt><dd>{NEEDS[lookup.need] ?? ""}</dd>
                  <dt>Fees</dt><dd>{PAY[lookup.pay] ?? ""}</dd>
                  <dt>Linked case</dt><dd>{lookup.caseRef || "None"}</dd>
                </dl>
              ) : (
                <p>
                  <strong>No request on this device carries that code.</strong> Codes never contain the digit 0 or the
                  letter O. A request sent from another browser cannot be reached from here.
                </p>
              )}
            </div>
          )}
        </section>
      </main>

      <footer>
        <div className="wrap">
          <p>
            <strong>This site does not practise law.</strong> Nothing on these pages is legal advice, and reading it
            creates no lawyer-client relationship. Only an advocate who has heard your full facts can advise you.
          </p>
          <p>
            <strong>Advocates:</strong> to join the panel, write with your enrolment number and State Bar Council.
            Panel entries carry no ratings, no rankings and no ordering except alphabetical, and the site takes no
            share of any fee — sharing fees with a non-advocate is not permitted, and neither is paying for referrals.
          </p>
          <p>
            <strong>Helplines and schemes change.</strong> Numbers here were checked in 2026 against NALSA and the
            Department of Justice. Confirm on nalsa.gov.in or tele-law.in before relying on them.
          </p>
        </div>
      </footer>
    </div>
  );
}
