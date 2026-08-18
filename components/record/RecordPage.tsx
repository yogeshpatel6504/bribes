"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import Lightbox from "@/components/Lightbox";
import SiteHeader from "@/components/SiteHeader";
import FundSheet from "./FundSheet";
import LegalSheet from "./LegalSheet";
import ReportCard from "./ReportCard";
import ReportForm, { type DraftReport } from "./ReportForm";
import { cityKey, normaliseCity, shortRupees } from "@/lib/format";
import { reportRef } from "@/lib/codes";
import { scrollTo } from "@/lib/motion";
import { DEPTS, STATES } from "@/lib/reference";
import { freshSeed } from "@/lib/seed";
import { useLocalStore } from "@/lib/localStore";
import { confirmationsStore, reportsStore } from "@/lib/stores";
import { ATT_PUBLIC, attKey, deleteAttachments, readRaw, saveAttachments } from "@/lib/storage";
import { isSafeImageData } from "@/lib/images";
import type { Report } from "@/lib/types";

type Sort = "new" | "same" | "high" | "low";
const EMPTY_QUERY = { state: "", city: "", area: "", dept: "", sort: "new" as Sort };

export default function RecordPage() {
  const [storedReports, setStoredReports] = useLocalStore(reportsStore);
  const [storedVotes, setStoredVotes] = useLocalStore(confirmationsStore);
  const loaded = storedReports !== null;
  const reports = useMemo(() => storedReports ?? [], [storedReports]);
  const votes = useMemo(() => new Set(storedVotes ?? []), [storedVotes]);

  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState(EMPTY_QUERY);
  const [areaInput, setAreaInput] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [fundFor, setFundFor] = useState<string | null>(null);
  const [legalFor, setLegalFor] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const formRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  /* Attachments are read back one key at a time and validated — a value from
     storage is never trusted as markup, so a poisoned entry can never become
     an onerror handler. */
  const attachments = useMemo(() => {
    const map: Record<string, string> = {};
    for (const r of reports) {
      for (let i = 0; i < (r.atts || 0); i++) {
        const key = attKey(ATT_PUBLIC, r.id, i);
        const value = readRaw(key);
        if (isSafeImageData(value)) map[key] = value;
      }
    }
    return map;
  }, [reports]);

  useEffect(() => {
    const t = setTimeout(() => setQuery((q) => ({ ...q, area: areaInput.trim() })), 180);
    return () => clearTimeout(t);
  }, [areaInput]);

  function persist(rows: Report[]) {
    if (!setStoredReports(rows)) {
      setNotice("Saved on screen only — this browser refused to store it, so it will disappear on reload.");
    }
  }

  /* ---------- derived ---------- */
  const cities = useMemo(() => {
    const pool = query.state ? reports.filter((r) => r.state === query.state) : reports;
    const seen = new Map<string, string>();
    pool.forEach((r) => seen.set(cityKey(r.city), normaliseCity(r.city)));
    return [...seen.values()].sort((a, b) => a.localeCompare(b));
  }, [reports, query.state]);

  const allCities = useMemo(() => {
    const seen = new Map<string, string>();
    reports.forEach((r) => seen.set(cityKey(r.city), normaliseCity(r.city)));
    return [...seen.values()].sort((a, b) => a.localeCompare(b));
  }, [reports]);

  const rows = useMemo(() => {
    const out = reports.filter(
      (r) =>
        (!query.state || r.state === query.state) &&
        (!query.city || cityKey(r.city) === cityKey(query.city)) &&
        (!query.dept || r.dept === query.dept) &&
        (!query.area || `${r.area} ${r.service}`.toLowerCase().includes(query.area.toLowerCase())),
    );
    if (query.sort === "same") out.sort((a, b) => (b.same || 0) - (a.same || 0) || b.ts - a.ts);
    else if (query.sort === "high") out.sort((a, b) => b.amount - a.amount);
    else if (query.sort === "low") out.sort((a, b) => a.amount - b.amount);
    else out.sort((a, b) => b.ts - a.ts);
    return out;
  }, [reports, query]);

  const stats = useMemo(() => {
    const total = reports.reduce((s, r) => s + Number(r.amount || 0), 0);
    const byDept = new Map<string, number>();
    reports.forEach((r) => byDept.set(r.dept, (byDept.get(r.dept) || 0) + 1));
    const top = [...byDept.entries()].sort((a, b) => b[1] - a[1])[0];
    return {
      count: reports.length,
      total: shortRupees(total),
      dept: top ? top[0].split(/[/(]/)[0].trim() : "—",
      cities: new Set(reports.map((r) => cityKey(r.city))).size,
    };
  }, [reports]);

  const fundReport = reports.find((r) => r.id === fundFor) ?? null;
  const legalReport = reports.find((r) => r.id === legalFor) ?? null;

  /* ---------- actions ---------- */
  function openForm() {
    setFormOpen(true);
    requestAnimationFrame(() => scrollTo(formRef.current));
  }

  function confirmReport(id: string) {
    const next = new Set(votes);
    const rows = reports.map((r) => {
      if (r.id !== id) return r;
      const same = Number(r.same) || 0;
      return { ...r, same: next.has(id) ? Math.max(0, same - 1) : same + 1 };
    });
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setStoredVotes([...next]);
    persist(rows);
  }

  function addReport(draft: DraftReport) {
    const id = `${Date.now()}`;
    const record: Report = {
      id,
      ref: reportRef(),
      state: draft.state,
      city: normaliseCity(draft.city),
      area: draft.area,
      dept: draft.dept,
      service: draft.service,
      amount: draft.amount,
      month: draft.month,
      delay: draft.delay,
      outcome: draft.outcome,
      story: draft.story,
      ts: Date.now(),
      same: 0,
      verified: false,
      goal: 0,
      raised: 0,
      atts: draft.images.length,
    };
    persist([...reports, record]);
    if (draft.images.length && !saveAttachments(ATT_PUBLIC, id, draft.images)) {
      setNotice("The report was saved but its images were too large for this browser to keep.");
    }
    setFormOpen(false);
    setQuery(EMPTY_QUERY);
    setAreaInput("");
    requestAnimationFrame(() => scrollTo(listRef.current?.firstElementChild, "center"));
  }

  function pledge(id: string, amount: number) {
    if (
      !window.confirm(
        `This is a prototype. No payment screen opens and no money is taken.\n\nAdd a demonstration pledge of ₹${amount.toLocaleString("en-IN")} to this case?`,
      )
    )
      return;
    persist(reports.map((r) => (r.id === id ? { ...r, raised: (Number(r.raised) || 0) + amount } : r)));
  }

  function resetAll() {
    if (!window.confirm("Delete every report on this page and put the samples back?")) return;
    reports.forEach((r) => deleteAttachments(ATT_PUBLIC, r.id, r.atts || 0));
    setStoredVotes([]);
    persist(freshSeed());
  }

  return (
    <div className="page page-record">
      <SiteHeader
        current="record"
        strapline="The receipt you never got"
        action={
          <button className="btn" onClick={openForm}>
            File a report
          </button>
        }
      />

      <main className="wrap">
        <section className="hero">
          <div className="stub">
            <p className="eyebrow">Public record · Anonymous · India</p>
            <h1>
              A bribe is money paid with <em>no receipt</em>.
            </h1>
            <p>
              File the missing one. Say which office asked, what it was for, and how much — without naming any person.
              Every report is public, so anyone can see which departments demand money and how much they ask for.
            </p>
            <div className="ruled">
              <div className="fig">
                <b>{loaded ? stats.count : "—"}</b>
                <small>Reports filed</small>
              </div>
              <div className="fig">
                <b>{loaded ? stats.total : "—"}</b>
                <small>Total reported</small>
              </div>
              <div className="fig">
                <b style={loaded && stats.dept.length > 18 ? { fontSize: 15 } : undefined}>
                  {loaded ? stats.dept : "—"}
                </b>
                <small>Most reported</small>
              </div>
              <div className="fig">
                <b>{loaded ? stats.cities : "—"}</b>
                <small>Cities covered</small>
              </div>
            </div>
            <button className="btn" onClick={openForm}>
              File a report
            </button>
          </div>
        </section>

        <div ref={formRef}>
          {formOpen ? <ReportForm cities={allCities} onSubmit={addReport} onCancel={() => setFormOpen(false)} /> : null}
        </div>

        <section className="filters">
          <div className="row">
            <div className="field">
              <label htmlFor="q-state">State</label>
              <select
                id="q-state"
                value={query.state}
                onChange={(e) => setQuery({ ...query, state: e.target.value, city: "" })}
              >
                <option value="">All states</option>
                {STATES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="q-city">City</label>
              <select id="q-city" value={query.city} onChange={(e) => setQuery({ ...query, city: e.target.value })}>
                <option value="">All cities</option>
                {cities.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="q-area">Area or office</label>
              <input id="q-area" placeholder="Search" value={areaInput} onChange={(e) => setAreaInput(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="q-dept">Department</label>
              <select id="q-dept" value={query.dept} onChange={(e) => setQuery({ ...query, dept: e.target.value })}>
                <option value="">All departments</option>
                {DEPTS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="q-sort">Sort</label>
              <select
                id="q-sort"
                value={query.sort}
                onChange={(e) => setQuery({ ...query, sort: e.target.value as Sort })}
              >
                <option value="new">Newest first</option>
                <option value="same">Most people affected</option>
                <option value="high">Highest amount</option>
                <option value="low">Lowest amount</option>
              </select>
            </div>
          </div>
        </section>

        <div className="count">
          <p aria-live="polite">
            {!loaded
              ? "Loading reports…"
              : rows.length === reports.length
                ? `Showing all ${reports.length} reports`
                : `Showing ${rows.length} of ${reports.length} reports`}
          </p>
          <button
            className="btn-quiet"
            onClick={() => {
              setQuery(EMPTY_QUERY);
              setAreaInput("");
            }}
          >
            Clear filters
          </button>
        </div>

        {notice ? <p className="error">{notice}</p> : null}

        <div className="list" ref={listRef}>
          {rows.length ? (
            rows.map((r) => (
              <ReportCard
                key={r.id}
                report={r}
                all={reports}
                voted={votes.has(r.id)}
                open={expanded.has(r.id)}
                attachments={attachments}
                onConfirm={() => confirmReport(r.id)}
                onToggle={() =>
                  setExpanded((prev) => {
                    const next = new Set(prev);
                    if (next.has(r.id)) next.delete(r.id);
                    else next.add(r.id);
                    return next;
                  })
                }
                onFund={() => setFundFor(r.id)}
                onLegal={() => setLegalFor(r.id)}
                onOpenImage={setLightbox}
              />
            ))
          ) : (
            <div className="empty">
              <h3>Nothing filed here yet</h3>
              <p>No report matches these filters. Clear them, or file the first one for this area.</p>
              <button className="btn" onClick={openForm}>
                File a report
              </button>
            </div>
          )}
        </div>
      </main>

      <footer>
        <div className="wrap">
          <p>
            <strong>Prototype.</strong> Reports here are stored in this browser only, on this device — nobody else can
            see them. Entries marked <span className="tag demo">Sample</span> are made-up examples, added so the
            filters have something to work with.
          </p>
          <p>
            This site collects offices, not people. It does not register complaints with any authority. To make a
            formal complaint, contact your state Anti-Corruption Bureau or the Central Vigilance Commission. If you
            cannot afford to have your case published, <Link href="/file-privately">file it privately</Link>.
          </p>
          <p>
            <button className="btn-quiet" onClick={resetAll}>
              Clear all reports and reload samples
            </button>
          </p>
        </div>
      </footer>

      {fundReport ? (
        <FundSheet
          report={fundReport}
          onPledge={(amount) => pledge(fundReport.id, amount)}
          onClose={() => setFundFor(null)}
        />
      ) : null}
      {legalReport ? <LegalSheet report={legalReport} onClose={() => setLegalFor(null)} /> : null}
      {lightbox ? (
        <Lightbox src={lightbox} alt="Proof attached to a report" onClose={() => setLightbox(null)} />
      ) : null}
    </div>
  );
}
