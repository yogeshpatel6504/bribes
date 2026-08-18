"use client";

import Sheet from "@/components/Sheet";
import { rupees } from "@/lib/format";
import type { Report } from "@/lib/types";

const TIERS = [
  { amount: 50, title: "File one RTI on this file", note: "Asks which officer holds it and why it is delayed" },
  { amount: 500, title: "Certified copies and a formal appeal", note: "Puts the delay on the record with a deadline" },
  { amount: 2000, title: "An hour of a lawyer's time", note: "Advice before the reporter files anything" },
];

export default function FundSheet({
  report,
  onPledge,
  onClose,
}: {
  report: Report;
  onPledge: (amount: number) => void;
  onClose: () => void;
}) {
  const raised = Number(report.raised) || 0;
  const goal = Number(report.goal) || 0;
  const pct = goal ? Math.min(100, Math.round((raised / goal) * 100)) : 0;

  return (
    <Sheet label={`Case fund for report ${report.ref}`} onClose={onClose}>
      <p className="demo-flag">Prototype — no payment is taken and no money moves</p>
      <p className="sub">Case fund · {report.ref}</p>
      <h2>
        {report.service}, {report.city}
      </h2>
      <p className="sub">
        {report.dept} · {report.area}
      </p>

      {report.verified ? (
        <>
          <section>
            <h3>Raised so far</h3>
            <p className="raised">
              {rupees(raised)} <span>of {rupees(goal)}</span>
            </p>
            <div className="track">
              <div className="fill" style={{ width: `${pct}%` }} />
            </div>
            <p className="sub" style={{ margin: 0 }}>
              {pct}% funded · {rupees(Math.max(0, goal - raised))} still needed
            </p>
          </section>

          <section>
            <h3>What the money pays for</h3>
            <table className="ledger">
              <tbody>
                <tr>
                  <td>RTI applications on the file, plus postage and certified copies</td>
                  <td>{rupees(600)}</td>
                </tr>
                <tr>
                  <td>Appeal under the state service guarantee law, drafting and filing</td>
                  <td>{rupees(1400)}</td>
                </tr>
                <tr>
                  <td>Two hours of a lawyer&rsquo;s time to advise the person who reported</td>
                  <td>{rupees(4000)}</td>
                </tr>
              </tbody>
            </table>
            <p>
              Nothing is paid to the person who filed the report. Money is spent by the trust that runs this site,
              against receipts, and every rupee is published in a monthly statement with the reference number it was
              spent on.
            </p>
            <p>
              If this case is dropped or the reporter withdraws, contributors are asked whether to refund or move the
              balance to the general legal fund. Nothing moves without being asked.
            </p>
          </section>

          <section>
            <h3 className="blue">Choose an amount</h3>
            <div className="tiers">
              {TIERS.map((t) => (
                <button key={t.amount} className="tier" onClick={() => onPledge(t.amount)}>
                  <b>{rupees(t.amount)}</b>
                  <span>
                    {t.title}
                    <small>{t.note}</small>
                  </span>
                </button>
              ))}
            </div>
          </section>
        </>
      ) : (
        <>
          <section>
            <h3>This case cannot take money yet</h3>
            <div className="locked">
              <p style={{ margin: "0 0 10px" }}>
                <strong>Funding opens only after a report is verified.</strong> A moderator checks the office exists,
                the service is real, the amount is plausible, and any proof attached matches the story. Until then
                this case can be confirmed and shared, but not funded.
              </p>
              <p style={{ margin: 0 }}>
                This is deliberate. A site that lets any anonymous report collect money immediately becomes a place to
                invent stories for cash, and one fake case would discredit every real one on the site.
              </p>
            </div>
          </section>
          <section>
            <h3 className="blue">What helps right now</h3>
            <ul>
              <li>
                Press <strong>Same here</strong> if this happened to you at the same office. Confirmations are what
                move a report into the verification queue.
              </li>
              <li>
                File your own report for that office. Several reports about one counter are far harder to dismiss than
                one.
              </li>
              <li>
                Contribute to the general legal fund instead, which pays for RTIs and lawyers across every verified
                case.
              </li>
            </ul>
          </section>
        </>
      )}

      <p className="fine">
        Money for this case would be collected by the registered trust that runs this site, not by the person who
        reported and not by any individual. Contributions are not tax deductible unless the trust holds 80G
        registration, and contributions from outside India cannot be accepted at all without registration under the
        Foreign Contribution (Regulation) Act, 2010. Funding a case does not guarantee any outcome, and no one here
        can promise an investigation, only that the steps listed above will be paid for and published.
      </p>
    </Sheet>
  );
}
