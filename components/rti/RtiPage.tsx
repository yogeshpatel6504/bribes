"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import SiteHeader from "@/components/SiteHeader";
import RtiBuilder from "./RtiBuilder";
import { DEPTS, STATES, stateBody } from "@/lib/reference";
import { rtiRoute } from "@/lib/rti";

export default function RtiPage() {
  const [state, setState] = useState("");
  const [dept, setDept] = useState("");
  const route = useMemo(() => rtiRoute(dept, state), [dept, state]);
  const s = stateBody(state);

  return (
    <div className="page page-legal page-rti">
      <SiteHeader current="rti" strapline="File an RTI" />

      <main className="wrap">
        <section className="hero no-print">
          <p className="eyebrow">Ten rupees · Thirty days · No reason needed</p>
          <h1>
            An RTI moves a stuck file <em>without confronting anyone</em>.
          </h1>
          <p className="lead">
            Most people who are asked for money do not want a criminal case. They want the work done. A written
            question that the office is legally bound to answer in thirty days does that more often than a complaint
            does — and it leaves a record if you later need one.
          </p>
        </section>

        <section className="stub no-print">
          <h2>What it is, in four lines</h2>
          <p className="sub">Right to Information Act, 2005</p>
          <ul>
            <li>
              Any citizen of India may ask any public authority for information it holds on a record. You do not have
              to say why you want it — <strong>section 6(2)</strong> says so in as many words.
            </li>
            <li>
              The office has <strong>thirty days</strong> to answer. Forty-eight hours where a life or liberty is at
              stake. Five days more if you file through an Assistant PIO.
            </li>
            <li>
              If they miss the deadline, the information becomes <strong>free of charge</strong> under section 7(6),
              and the officer can be fined ₹250 a day up to ₹25,000 under section 20.
            </li>
            <li>
              If they refuse or say nothing, you appeal. First appeal within thirty days, to the First Appellate
              Authority in the same office. No fee.
            </li>
          </ul>
        </section>

        <section className="stub no-print">
          <h2>Where yours goes</h2>
          <p className="sub">Pick the office and this changes</p>

          <div className="grid">
            <div className="field">
              <label htmlFor="rr-state">State or UT</label>
              <select id="rr-state" value={state} onChange={(e) => setState(e.target.value)}>
                <option value="">Choose a state</option>
                {STATES.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="rr-dept">Department</label>
              <select id="rr-dept" value={dept} onChange={(e) => setDept(e.target.value)}>
                <option value="">Choose a department</option>
                {DEPTS.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </div>
          </div>

          <h3>{route.scope === "central" ? "This is a central government body" : "This is a state government body"}</h3>
          <p>
            Address it to <strong>{route.addressee}</strong> of that office.{" "}
            {route.scope === "central"
              ? "Central departments answer to the Central Information Commission, not to a state one."
              : "State departments answer to the State Information Commission."}
          </p>
          <ul>
            {route.channels.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>

          <h3 className="blue">The fee</h3>
          <p>{route.fee} You pay separately for copies — commonly ₹2 a page — and the office must tell you the amount
          before it sends them. A Below Poverty Line cardholder pays nothing at all under section 7(5).</p>

          {route.scope === "state" && s.act ? (
            <>
              <h3>There may be a faster route as well</h3>
              <p>
                {state} has the <strong>{s.act}</strong>. It fixes a time limit for the service itself and names an
                appeal officer who can be penalised for missing it. Where an RTI tells you what happened to your file,
                that Act can compel the service. Many people file both on the same day.
              </p>
            </>
          ) : null}
        </section>

        <RtiBuilder />

        <section className="stub no-print">
          <h2>After you send it</h2>
          <p className="sub">Keep the dates</p>
          <ol className="steps">
            <li>
              <strong>Day 0.</strong> The office receives it. That date, not the date you posted it, starts the clock.
              This is why the acknowledgement or the speed post receipt matters.
            </li>
            <li>
              <strong>Day 30.</strong> The reply is due. If it does not come, the information is now free and you do
              not pay for the copies.
            </li>
            <li>
              <strong>First appeal, within 30 days of the reply or of the deadline passing.</strong> It goes to the
              First Appellate Authority — a senior officer in the same public authority. No fee, no form. Write what
              you asked for, what you got, and what is missing.
            </li>
            <li>
              <strong>Second appeal, within 90 days of the first appeal being decided or lapsing.</strong> It goes to
              the State Information Commission, or to the Central Information Commission at cic.gov.in for a central
              body. This is where penalties get imposed.
            </li>
          </ol>

          <h3 className="blue">If the reply says nothing useful</h3>
          <p>
            A common answer is that the information is &ldquo;not available&rdquo; or that your request is a question
            rather than information. Read section 2(f): information means any material in any form held by the
            authority. Re-ask for the record itself — the noting sheet, the register entry, the certified copy — and
            say in the appeal that the earlier reply did not deal with the request as framed.
          </p>
        </section>

        <section className="stub no-print">
          <h2>What this page cannot do</h2>
          <p className="sub">Said plainly</p>
          <ul>
            <li>
              It does not file anything for you. An RTI application is made by a citizen in their own name, and no
              agent can do it for you. This page writes the letter; you send it.
            </li>
            <li>
              It does not pay the fee, and it cannot get an acknowledgement on your behalf.
            </li>
            <li>
              It is not legal advice. For advice on your own situation, see <Link href="/legal-help">Legal help</Link>,
              which starts with free legal aid.
            </li>
            <li>
              It stores nothing. Close this tab and the name and address you typed are gone. If you want to keep the
              application, print it or copy it before you leave.
            </li>
          </ul>
        </section>
      </main>

      <footer className="no-print">
        <div className="wrap">
          <p>
            <strong>Written for general understanding as of 2026.</strong> Fees, portals and state rules change.
            Confirm the current fee and the correct PIO on the official website of that department before you send
            anything, and confirm the online route on rtionline.gov.in for a central body.
          </p>
          <p>
            If an office asked you for money to do this work, it belongs on the{" "}
            <Link href="/">public record</Link> as well — offices, not people. If you cannot afford to have it
            published, <Link href="/file-privately">file it privately</Link>.
          </p>
        </div>
      </footer>
    </div>
  );
}
