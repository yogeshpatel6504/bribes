"use client";

import Link from "next/link";
import { useState } from "react";
import ImagePicker from "@/components/ImagePicker";
import { DEPTS, STATES } from "@/lib/reference";
import type { Outcome } from "@/lib/types";

export type DraftReport = {
  state: string;
  city: string;
  area: string;
  dept: string;
  service: string;
  amount: number;
  month: string;
  delay: string;
  story: string;
  outcome: Outcome;
  images: string[];
};

const EMPTY = {
  state: "", city: "", area: "", dept: "", service: "",
  amount: "", month: "", delay: "", story: "", outcome: "paid" as Outcome,
};

export default function ReportForm({
  cities,
  onSubmit,
  onCancel,
}: {
  cities: string[];
  onSubmit: (draft: DraftReport) => void;
  onCancel: () => void;
}) {
  const [f, setF] = useState(EMPTY);
  const [images, setImages] = useState<string[]>([]);
  const [agree, setAgree] = useState(false);
  const [err, setErr] = useState("");

  const set = <K extends keyof typeof EMPTY>(key: K, value: (typeof EMPTY)[K]) =>
    setF((prev) => ({ ...prev, [key]: value }));

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = {
      state: f.state.trim(), city: f.city.trim(), area: f.area.trim(),
      dept: f.dept.trim(), service: f.service.trim(),
    };
    if (Object.values(trimmed).some((v) => !v)) {
      setErr("Fill in the state, city, area, department and what you needed.");
      return;
    }
    const amount = Number(f.amount);
    if (!f.amount.trim() || !(amount >= 0)) {
      setErr("Enter the amount in rupees. Put 0 if no figure was named.");
      return;
    }
    if (!agree) {
      setErr("Tick the box to confirm the report is true and names no one.");
      return;
    }
    setErr("");
    onSubmit({
      ...trimmed,
      amount,
      month: f.month,
      delay: f.delay.trim(),
      story: f.story.trim(),
      outcome: f.outcome,
      images,
    });
    setF(EMPTY);
    setImages([]);
    setAgree(false);
  }

  return (
    <section className="panel">
      <div className="stub">
        <h2>File a report</h2>
        <p className="lead">Takes about a minute. You are not asked for your name, phone number or email.</p>
        <div className="warn">
          <strong>Do not name any individual.</strong> Name the office and the department only —
          &ldquo;Sub-Registrar office, Naranpura&rdquo;, not a person. Reports naming people are removed.
          <br />
          <br />
          This report gets published on the site. If you cannot afford that,{" "}
          <Link href="/file-privately">file it privately instead</Link> — a private filing is read only by the review
          team and is never listed.
        </div>

        <form onSubmit={submit} noValidate>
          <div className="grid">
            <div className="field">
              <label htmlFor="f-state">
                State or UT <span className="req">*</span>
              </label>
              <select id="f-state" value={f.state} onChange={(e) => set("state", e.target.value)}>
                <option value="">Choose a state</option>
                {STATES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="f-city">
                City or town <span className="req">*</span>
              </label>
              <input
                id="f-city"
                list="cityList"
                placeholder="Ahmedabad"
                value={f.city}
                onChange={(e) => set("city", e.target.value)}
              />
              <datalist id="cityList">
                {cities.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <div className="field">
              <label htmlFor="f-area">
                Area or office <span className="req">*</span>
              </label>
              <input
                id="f-area"
                placeholder="Naranpura, Sub-Registrar office"
                value={f.area}
                onChange={(e) => set("area", e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="f-dept">
                Department <span className="req">*</span>
              </label>
              <select id="f-dept" value={f.dept} onChange={(e) => set("dept", e.target.value)}>
                <option value="">Choose a department</option>
                {DEPTS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="f-service">
                What did you need? <span className="req">*</span>
              </label>
              <input
                id="f-service"
                placeholder="Property registration"
                value={f.service}
                onChange={(e) => set("service", e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="f-amount">
                Amount asked, in rupees <span className="req">*</span>
              </label>
              <input
                id="f-amount"
                type="number"
                min={0}
                step={1}
                placeholder="5000"
                value={f.amount}
                onChange={(e) => set("amount", e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="f-month">Month it happened</label>
              <input id="f-month" type="month" value={f.month} onChange={(e) => set("month", e.target.value)} />
            </div>

            <div className="field">
              <label htmlFor="f-delay">How long were you made to wait?</label>
              <input
                id="f-delay"
                placeholder="3 visits over 2 weeks"
                value={f.delay}
                onChange={(e) => set("delay", e.target.value)}
              />
            </div>

            <div className="field wide">
              <label id="outcome-label">
                What happened <span className="req">*</span>
              </label>
              <div className="radios" role="radiogroup" aria-labelledby="outcome-label">
                {(
                  [
                    ["paid", "I paid"],
                    ["refused-got", "I refused and still got the work done"],
                    ["refused-denied", "I refused and the work was blocked"],
                    ["asked", "Money was asked, I walked away"],
                  ] as [Outcome, string][]
                ).map(([value, text]) => (
                  <label key={value}>
                    <input
                      type="radio"
                      name="outcome"
                      value={value}
                      checked={f.outcome === value}
                      onChange={() => set("outcome", value)}
                    />{" "}
                    {text}
                  </label>
                ))}
              </div>
            </div>

            <div className="field wide">
              <label htmlFor="f-story">Tell what happened</label>
              <textarea
                id="f-story"
                maxLength={900}
                placeholder="I applied for the mutation of my flat. The clerk kept returning the file for small corrections until an agent outside told me the rate."
                value={f.story}
                onChange={(e) => set("story", e.target.value)}
              />
              <span className="hint">
                No names, no phone numbers, no vehicle or case numbers. <span>{f.story.length} / 900</span>
              </span>
            </div>

            <ImagePicker
              label="Proof — photo or scan, if you have it"
              hint="Up to 3 images. Location and camera data are stripped from every photo before it is saved. Even so, cover faces, names, signatures, vehicle numbers and case numbers first — whatever you attach becomes public."
              images={images}
              onChange={setImages}
              onError={setErr}
            />

            <div className="field wide">
              <label className="check">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                <span>
                  This happened to me or to someone I know, it is true to the best of my knowledge, and I have not
                  named any individual.
                </span>
              </label>
            </div>
          </div>

          <div className="actions">
            <button className="btn" type="submit">
              Publish report
            </button>
            <button className="btn-ghost" type="button" onClick={onCancel}>
              Cancel
            </button>
            <span className="error" role="alert">
              {err}
            </span>
          </div>
        </form>
      </div>
    </section>
  );
}
