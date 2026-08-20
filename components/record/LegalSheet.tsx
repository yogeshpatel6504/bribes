"use client";

import Link from "next/link";
import Sheet from "@/components/Sheet";
import { CENTRAL_DEPTS, routeFor, stateBody } from "@/lib/reference";
import type { Report } from "@/lib/types";

/** Statutory information, re-verified before each release. Not legal advice. */
export default function LegalSheet({ report, onClose }: { report: Report; onClose: () => void }) {
  const s = stateBody(report.state);
  const lines = routeFor(report.dept, report.state);
  const paid = report.outcome === "paid";
  const central = CENTRAL_DEPTS.includes(report.dept);

  return (
    <Sheet label="Legal reference for this report" onClose={onClose}>
      <p className="sub">Legal reference · {report.ref}</p>
      <h2>
        {report.dept}, {report.state}
      </h2>
      <p className="sub">General information, not legal advice</p>

      <section>
        <h3>What the law calls this</h3>
        <p>
          A public servant who takes or asks for money to do a job they are already paid to do commits an offence
          under <span className="cite">section 7 of the Prevention of Corruption Act, 1988</span>, as amended in 2018.
          It carries three to seven years in prison and a fine.
        </p>
        <p>
          Where an agent, tout or middleman takes the money instead, <span className="cite">section 7A</span> covers
          them. Where the official threatened you or held your work hostage,{" "}
          <span className="cite">section 308 of the Bharatiya Nyaya Sanhita, 2023</span> (extortion) can apply on top.
        </p>
      </section>

      <section>
        <h3>{paid ? "Read this part first" : "If you are asked again"}</h3>
        <p>
          Since 2018, giving a bribe is itself an offence under <span className="cite">section 8</span>. But the
          section has a proviso that matters to you: a person who was <em>compelled</em> to pay is not liable,
          provided they report it to a law enforcement authority <strong>within seven days</strong>.
        </p>
        <p>
          {paid
            ? "That window is short and it starts from the day you paid. If it has passed, reporting is still the right thing to do and prosecution of a coerced payer is uncommon, but you should speak to a lawyer before filing rather than after."
            : "You have not paid, which puts you in the strongest position. Call the anti-corruption body first and let them set a trap with marked notes. A complaint made before the money changes hands is the one that convicts."}
        </p>
      </section>

      <section>
        <h3>Where a complaint about this office goes</h3>
        {s.tel && !central ? <p className="tel">{s.tel}</p> : null}
        <ul>
          {lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p>
          Complaints work better in writing, with the date, the office, what you needed and what was asked. Keep a
          stamped copy or an acknowledgement number.
        </p>
      </section>

      <section>
        <h3 className="blue">The quieter route that often works</h3>
        <p>
          Many people do not want a criminal case. They want the work done. Two tools usually move a stuck file
          without confronting anyone:
        </p>
        <ul>
          <li>
            <strong>An RTI application</strong> under the Right to Information Act, 2005. The central fee is ten
            rupees and several states set their own, and the office must reply in 30 days. Asking &ldquo;what is the
            current status of file number X, and which officer is it with&rdquo; makes the delay official and
            traceable. If no reply comes, the first appeal goes to the department&rsquo;s appellate officer within 30
            days. <Link href="/rti">This site will write the application for you</Link>.
          </li>
          {s.act ? (
            <li>
              <strong>{s.act}</strong>. This law fixes a time limit for the service you needed and names an appeal
              officer. Miss the deadline and the officer can be fined. Appeal under it rather than starting again.
            </li>
          ) : (
            <li>
              <strong>Your state&rsquo;s Right to Public Services Act</strong>, if it has one — most states do. These
              laws fix a time limit for each service and name an appeal officer who can be penalised for delay.
            </li>
          )}
          <li>
            <strong>CPGRAMS</strong> at pgportal.gov.in, which tracks the grievance and forces a recorded reply.
          </li>
        </ul>
      </section>

      <section>
        <h3>Before you go further</h3>
        <ul>
          <li>
            Write down what happened while it is fresh: date, time, office, counter, what was said, what was asked.
            Contemporaneous notes carry weight.
          </li>
          <li>
            <span className="cite">Section 17A</span> requires prior approval before a public servant is investigated
            for acts in the discharge of duty. This is why complaints stall. It does not apply where the officer is
            caught accepting money on the spot, which is why a trap is the stronger route.
          </li>
          <li>
            Whistleblower protection in India is thin. If you fear retaliation at work or in your locality, get a
            lawyer before you file, not after.
          </li>
        </ul>
      </section>

      <p className="fine">
        Written for general understanding as of 2026. Laws are amended, offices are renamed and helpline numbers
        change — confirm on the official state or CVC website before you rely on any contact here. This is not legal
        advice and this site is not a law firm. For your own situation, see <Link href="/legal-help">Legal help</Link>,
        which covers free legal aid under the Legal Services Authorities Act and how to reach an advocate.
      </p>
    </Sheet>
  );
}
