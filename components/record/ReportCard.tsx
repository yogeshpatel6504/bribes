"use client";

import { cityKey, dayLabel, monthLabel, rupees } from "@/lib/format";
import { OUTCOMES, STAMPS } from "@/lib/reference";
import { ATT_PUBLIC, attKey } from "@/lib/storage";
import type { Report } from "@/lib/types";

function Detail({ report, all }: { report: Report; all: Report[] }) {
  const sameOffice = all.filter((x) => x.dept === report.dept && cityKey(x.city) === cityKey(report.city));
  const avg = Math.round(sameOffice.reduce((s, x) => s + Number(x.amount || 0), 0) / sameOffice.length);
  const others = sameOffice.length - 1;
  const same = Number(report.same) || 0;

  return (
    <div className="detail">
      <dl>
        <dt>Reference</dt><dd>{report.ref}</dd>
        <dt>Department</dt><dd>{report.dept}</dd>
        <dt>Office</dt><dd>{report.area}</dd>
        <dt>Place</dt><dd>{report.city}, {report.state}</dd>
        <dt>Needed</dt><dd>{report.service}</dd>
        <dt>Amount</dt><dd>{rupees(report.amount)}</dd>
        <dt>When</dt><dd>{monthLabel(report.month)}</dd>
        <dt>Wait</dt><dd>{report.delay || "Not recorded"}</dd>
        <dt>Outcome</dt><dd>{OUTCOMES[report.outcome] || "Not recorded"}</dd>
        <dt>Proof</dt>
        <dd>{report.atts ? `${report.atts} image${report.atts > 1 ? "s" : ""} attached` : "None attached"}</dd>
        <dt>Confirmed by</dt>
        <dd>{same} {same === 1 ? "person who faced the same thing" : "people who faced the same thing"}</dd>
        <dt>Case fund</dt>
        <dd>
          {report.verified
            ? `${rupees(report.raised)} raised of ${rupees(report.goal)}`
            : "Not open — report awaiting verification"}
        </dd>
        <dt>Filed</dt><dd>{dayLabel(report.ts)}</dd>
      </dl>
      <p className="pattern">
        {others > 0 ? (
          <>
            {others} other report{others > 1 ? "s" : ""} from the same department in {report.city}. Average amount
            across all {sameOffice.length}: <strong>{rupees(avg)}</strong>.
          </>
        ) : (
          <>
            This is the only report so far from this department in {report.city}. One report is a story. Several
            become a pattern.
          </>
        )}
      </p>
    </div>
  );
}

export default function ReportCard({
  report,
  all,
  voted,
  open,
  attachments,
  onConfirm,
  onToggle,
  onFund,
  onLegal,
  onOpenImage,
}: {
  report: Report;
  all: Report[];
  voted: boolean;
  open: boolean;
  attachments: Record<string, string>;
  onConfirm: () => void;
  onToggle: () => void;
  onFund: () => void;
  onLegal: () => void;
  onOpenImage: (src: string) => void;
}) {
  const paid = report.outcome === "paid";
  const same = Number(report.same) || 0;

  return (
    <article className="stub rec">
      <div className="top">
        <div>
          <div className="ref">{report.ref}</div>
          <h3>{report.service}</h3>
          <p className="where">
            {report.area}, {report.city} · {report.state}
          </p>
          <span className="tag">{report.dept}</span>
          <span className="tag">{monthLabel(report.month)}</span>
          {report.delay ? <span className="tag">Waited {report.delay}</span> : null}
          {report.demo ? <span className="tag demo">Sample</span> : null}
          {report.atts ? <span className="tag proof">Proof attached</span> : null}
        </div>
        <div className={paid ? "stamp" : "stamp blue"}>{STAMPS[report.outcome]}</div>
      </div>

      <div className="amt">
        {rupees(report.amount)}
        <small>{paid ? "Paid, nothing on paper" : "Amount demanded"}</small>
      </div>

      {report.story ? <p className={open ? "story" : "story clip"}>{report.story}</p> : null}
      {open ? <Detail report={report} all={all} /> : null}

      {report.atts ? (
        <div className="atts">
          {Array.from({ length: report.atts }, (_, i) => {
            const src = attachments[attKey(ATT_PUBLIC, report.id, i)];
            return (
              <button
                key={i}
                className={src ? "att has" : "att"}
                aria-label={`Open proof ${i + 1}`}
                disabled={!src}
                onClick={() => src && onOpenImage(src)}
              >
                {src ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={src} alt={`Proof attached to report ${report.ref}`} />
                ) : (
                  "Missing"
                )}
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="foot">
        <button className={voted ? "metoo on" : "metoo"} aria-pressed={voted} onClick={onConfirm}>
          {voted ? "You confirmed this" : "Same here"} <b>{same}</b>
        </button>
        <button className="support" onClick={onFund}>
          {report.verified ? "Support this case" : "Support"}
        </button>
        <button className="more" aria-expanded={open} onClick={onToggle}>
          {open ? "Show less" : "See more details"}
        </button>
        <button className="legal" onClick={onLegal}>
          Get legal details
        </button>
      </div>
    </article>
  );
}
