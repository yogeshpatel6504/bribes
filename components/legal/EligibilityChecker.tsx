"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { scrollTo } from "@/lib/motion";

/* Section 12, Legal Services Authorities Act 1987. The listed categories carry
   no income test; the income route depends on a limit each state sets itself. */
const CATEGORIES = [
  "I am a member of a Scheduled Caste or Scheduled Tribe",
  "I am a woman, or the person needing help is a child",
  "I am a person with a disability",
  "I am an industrial workman",
  "I am in custody, or in a protective home, juvenile home or psychiatric facility",
  "I am a victim of trafficking or forced labour",
  "I have been hit by a disaster, ethnic violence, caste atrocity, flood, drought or earthquake",
];

export default function EligibilityChecker() {
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const [income, setIncome] = useState(false);
  const [verdict, setVerdict] = useState<"category" | "income" | "none" | null>(null);
  const verdictRef = useRef<HTMLDivElement>(null);

  function toggle(i: number) {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  }

  return (
    <section className="stub">
      <h2>Are you eligible for free aid?</h2>
      <p className="sub">Section 12, Legal Services Authorities Act</p>
      <p>Tick anything that applies. Nothing is stored and nothing is sent.</p>

      <fieldset>
        <legend>Any of these</legend>
        {CATEGORIES.map((text, i) => (
          <label className="check" key={text}>
            <input type="checkbox" checked={checked.has(i)} onChange={() => toggle(i)} />
            <span>{text}</span>
          </label>
        ))}
        <label className="check">
          <input type="checkbox" checked={income} onChange={(e) => setIncome(e.target.checked)} />
          <span>
            My yearly household income is low
            <small>
              The limit is fixed by each state, and is commonly somewhere between one and three lakh rupees. Higher
              limits apply for Supreme Court matters. Your district authority will tell you the exact figure.
            </small>
          </span>
        </label>
      </fieldset>

      <div className="actions">
        <button
          className="btn"
          onClick={() => {
            setVerdict(checked.size ? "category" : income ? "income" : "none");
            requestAnimationFrame(() => scrollTo(verdictRef.current, "nearest"));
          }}
        >
          Check
        </button>
        <button
          className="btn-ghost"
          onClick={() => {
            setChecked(new Set());
            setIncome(false);
            setVerdict(null);
          }}
        >
          Clear
        </button>
      </div>

      <div ref={verdictRef}>
        {verdict === "category" ? (
          <div className="verdict">
            <span className="flag">You are covered</span>
            <p>
              The categories you ticked are listed in section 12 of the Legal Services Authorities Act. For those
              categories there is <strong>no income test at all</strong> — a woman, a child, an SC or ST member, a
              person with a disability, an industrial workman or a person in custody qualifies regardless of what they
              earn.
            </p>
            <p>
              Call <strong>15100</strong>, or walk into the District Legal Services Authority at your district court
              with an identity document and anything that shows the category applies. Ask for a panel lawyer for a
              matter against a government office.
            </p>
          </div>
        ) : null}

        {verdict === "income" ? (
          <div className="verdict">
            <span className="flag maybe">Probably, on income</span>
            <p>
              Income-based aid depends on a limit set by your own state government, so nobody can tell you yes or no
              from this page. Call <strong>15100</strong> or ask the District Legal Services Authority for the current
              figure and the income proof they accept.
            </p>
            <p>
              Even if you are above the limit, <strong>Tele-Law on 14454</strong> gives pre-litigation advice by phone
              or video — check the current fee position on tele-law.in before you assume it costs anything.
            </p>
          </div>
        ) : null}

        {verdict === "none" ? (
          <div className="verdict">
            <span className="flag maybe">Probably not free aid</span>
            <p>
              Nothing you ticked brings you inside section 12, so you would likely be paying for a lawyer. Two things
              are still worth doing before you spend money.
            </p>
            <p>
              Call <strong>14454</strong> for Tele-Law advice, and <Link href="/rti">file an RTI</Link> on your stuck
              file first — a great many of these matters end there without a lawyer at all. If you still need one, send
              the request below.
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
