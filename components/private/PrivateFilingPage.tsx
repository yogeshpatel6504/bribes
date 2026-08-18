"use client";

import { useMemo, useRef, useState } from "react";
import ImagePicker from "@/components/ImagePicker";
import SiteHeader from "@/components/SiteHeader";
import { privateCode } from "@/lib/codes";
import { dayLabel, normaliseCity, rupees } from "@/lib/format";
import { scrollTo } from "@/lib/motion";
import { DEPTS, OUTCOMES, STATES } from "@/lib/reference";
import { useLocalStore } from "@/lib/localStore";
import { privateFilingsStore } from "@/lib/stores";
import { ATT_PRIVATE, deleteAttachments, saveAttachments } from "@/lib/storage";
import type { Outcome, PrivateFiling } from "@/lib/types";

const EMPTY = {
  state: "", city: "", area: "", dept: "", service: "", amount: "", month: "",
  workStatus: "pending", story: "", contact: "", callWhen: "", outcome: "paid" as Outcome,
};

/* Consent is itemised, never blanket. Only "count in statistics" defaults to on. */
const EMPTY_CONSENT = { stats: true, acb: false, lawyer: false, press: false, publish: false };

export default function PrivateFilingPage() {
  const [stored, setStored] = useLocalStore(privateFilingsStore);
  const filings = useMemo(() => stored ?? [], [stored]);
  const [f, setF] = useState(EMPTY);
  const [consent, setConsent] = useState(EMPTY_CONSENT);
  const [images, setImages] = useState<string[]>([]);
  const [agree, setAgree] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState<{ record: PrivateFiling; saved: boolean } | null>(null);
  const [copyLabel, setCopyLabel] = useState("Copy the code");
  const [lookupCode, setLookupCode] = useState("");
  const [lookup, setLookup] = useState<{ found: PrivateFiling | null; message?: string } | null>(null);

  const formRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  const set = <K extends keyof typeof EMPTY>(key: K, value: (typeof EMPTY)[K]) =>
    setF((prev) => ({ ...prev, [key]: value }));

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = {
      state: f.state.trim(), city: normaliseCity(f.city), area: f.area.trim(),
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
    if (!f.story.trim()) {
      setErr("Write what happened. This is the part a reviewer reads.");
      return;
    }
    if (!agree) {
      setErr("Tick the last box to confirm the filing is true.");
      return;
    }
    setErr("");

    const record: PrivateFiling = {
      code: privateCode(),
      ...trimmed,
      amount,
      month: f.month,
      workStatus: f.workStatus,
      outcome: f.outcome,
      story: f.story.trim(),
      contact: f.contact.trim(),
      callWhen: f.callWhen.trim(),
      consent,
      atts: images.length,
      status: "Received",
      ts: Date.now(),
    };

    const rows = [...filings, record];
    const saved = setStored(rows) && saveAttachments(ATT_PRIVATE, record.code, images);

    setF(EMPTY);
    setConsent(EMPTY_CONSENT);
    setImages([]);
    setAgree(false);
    setDone({ record, saved });
    requestAnimationFrame(() => scrollTo(doneRef.current));
  }

  function runLookup() {
    const code = lookupCode.trim().toUpperCase();
    const found = filings.find((x) => x.code === code) ?? null;
    setLookup({ found });
  }

  function withdraw(record: PrivateFiling) {
    if (!window.confirm("Withdraw this filing and delete it, including any images? This cannot be undone.")) return;
    deleteAttachments(ATT_PRIVATE, record.code, record.atts || 0);
    setStored(filings.filter((x) => x.code !== record.code));
    setLookup({ found: null, message: "Withdrawn. The filing and its images are deleted. The code no longer works." });
  }

  function wipe() {
    if (!window.confirm("Delete every private filing stored in this browser? This cannot be undone.")) return;
    filings.forEach((x) => deleteAttachments(ATT_PRIVATE, x.code, x.atts || 0));
    setStored([]);
    setLookup({ found: null, message: "Deleted. Nothing filed privately remains in this browser." });
  }

  const routed = done
    ? [
        done.record.consent.acb && "the Anti-Corruption Bureau",
        done.record.consent.lawyer && "a lawyer",
        done.record.consent.press && "a journalist",
      ].filter(Boolean)
    : [];

  return (
    <div className="page page-private">
      <SiteHeader
        current="private"
        strapline="Private filing"
        action={
          <button
            className="exit"
            title="Leaves this page immediately"
            onClick={() => window.location.replace("https://www.google.com")}
          >
            Leave now
          </button>
        }
      />

      <main className="wrap">
        <section className="hero">
          <p className="eyebrow">Not published · Not listed · Not searchable</p>
          <h1>
            Tell us what happened <em>without publishing it</em>.
          </h1>
          <p className="lead">
            Some people cannot afford to have their case appear on a public page — a pending file, a job at stake, a
            small town where the office knows everyone. File it here instead. It goes to the review team and nowhere
            else.
          </p>
        </section>

        <div className="split">
          <div className="pub">
            <h3>The public record</h3>
            <ul>
              <li>Appears on the site the moment you post it</li>
              <li>Anyone can read, filter and confirm it</li>
              <li>Can collect a case fund once verified</li>
              <li>Builds the pattern that gets a department noticed</li>
            </ul>
          </div>
          <div className="priv">
            <h3>A private filing</h3>
            <ul>
              <li>Read only by the review team</li>
              <li>Never listed, never searchable, never funded</li>
              <li>Counted in public totals only as a number, with no detail attached</li>
              <li>Passed to an authority or a lawyer only if you tick that box below</li>
            </ul>
          </div>
        </div>

        <div ref={formRef}>
          {done ? null : (
            <section className="stub">
              <p className="demo-flag">Prototype — stored only in this browser, on this device</p>
              <h2>File privately</h2>
              <p className="sub">No account, no name required</p>

              <div className="warn blue">
                Leave the contact fields empty and this filing is fully anonymous — but then nobody can come back to
                you with a question, and a case that cannot be checked usually stops there. Fill them in only if you
                accept that trade.
              </div>

              {/* autoComplete off throughout: this page is written for a shared or
                  borrowed device, where saved form data outlives the visit. */}
              <form onSubmit={submit} noValidate autoComplete="off">
                <div className="grid">
                  <div className="field">
                    <label htmlFor="p-state">
                      State or UT <span className="req">*</span>
                    </label>
                    <select id="p-state" value={f.state} onChange={(e) => set("state", e.target.value)}>
                      <option value="">Choose a state</option>
                      {STATES.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label htmlFor="p-city">
                      City or town <span className="req">*</span>
                    </label>
                    <input
                      id="p-city"
                      placeholder="Ahmedabad"
                      autoComplete="off"
                      value={f.city}
                      onChange={(e) => set("city", e.target.value)}
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="p-area">
                      Area or office <span className="req">*</span>
                    </label>
                    <input
                      id="p-area"
                      placeholder="Naranpura, Sub-Registrar office"
                      autoComplete="off"
                      value={f.area}
                      onChange={(e) => set("area", e.target.value)}
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="p-dept">
                      Department <span className="req">*</span>
                    </label>
                    <select id="p-dept" value={f.dept} onChange={(e) => set("dept", e.target.value)}>
                      <option value="">Choose a department</option>
                      {DEPTS.map((d) => (
                        <option key={d}>{d}</option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label htmlFor="p-service">
                      What did you need? <span className="req">*</span>
                    </label>
                    <input
                      id="p-service"
                      placeholder="Property registration"
                      autoComplete="off"
                      value={f.service}
                      onChange={(e) => set("service", e.target.value)}
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="p-amount">
                      Amount asked, in rupees <span className="req">*</span>
                    </label>
                    <input
                      id="p-amount"
                      type="number"
                      min={0}
                      step={1}
                      placeholder="5000"
                      autoComplete="off"
                      value={f.amount}
                      onChange={(e) => set("amount", e.target.value)}
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="p-month">Month it happened</label>
                    <input
                      id="p-month"
                      type="month"
                      autoComplete="off"
                      value={f.month}
                      onChange={(e) => set("month", e.target.value)}
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="p-status">Is the work still pending?</label>
                    <select id="p-status" value={f.workStatus} onChange={(e) => set("workStatus", e.target.value)}>
                      <option value="pending">Yes, still stuck</option>
                      <option value="done">No, it was completed</option>
                      <option value="abandoned">I gave up on it</option>
                    </select>
                  </div>

                  <div className="field wide">
                    <label id="p-outcome-label">
                      What happened <span className="req">*</span>
                    </label>
                    <div className="radios" role="radiogroup" aria-labelledby="p-outcome-label">
                      {(
                        [
                          ["paid", "I paid"],
                          ["refused-got", "I refused, work still done"],
                          ["refused-denied", "I refused, work blocked"],
                          ["asked", "Asked, I walked away"],
                        ] as [Outcome, string][]
                      ).map(([value, text]) => (
                        <label key={value}>
                          <input
                            type="radio"
                            name="p-outcome"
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
                    <label htmlFor="p-story">
                      Tell it in full <span className="req">*</span>
                    </label>
                    <textarea
                      id="p-story"
                      maxLength={2000}
                      autoComplete="off"
                      placeholder="Because this is not published, you can write more here than you would on the public page — dates, how many visits, what was said, what you were told to do."
                      value={f.story}
                      onChange={(e) => set("story", e.target.value)}
                    />
                    <span className="hint">
                      Nothing here is published. <span>{f.story.length} / 2000</span>
                    </span>
                  </div>

                  <ImagePicker
                    label="Proof — photo or scan"
                    hint="Up to 3 images. Location and camera data are stripped from every photo before it is stored."
                    images={images}
                    onChange={setImages}
                    onError={setErr}
                  />

                  <div className="field wide">
                    <fieldset>
                      <legend>If we need to reach you</legend>
                      <div className="grid">
                        <div className="field">
                          <label htmlFor="p-contact">Email or phone, if you want</label>
                          <input
                            id="p-contact"
                            placeholder="Leave empty to stay anonymous"
                            autoComplete="off"
                            value={f.contact}
                            onChange={(e) => set("contact", e.target.value)}
                          />
                        </div>
                        <div className="field">
                          <label htmlFor="p-when">Safe time to call</label>
                          <input
                            id="p-when"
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
                    <fieldset>
                      <legend>What we may do with this</legend>
                      <label className="check">
                        <input
                          type="checkbox"
                          checked={consent.stats}
                          onChange={(e) => setConsent({ ...consent, stats: e.target.checked })}
                        />
                        <span>
                          Count it in public totals
                          <small>
                            Only the state, department and amount become part of the statistics. Your account of what
                            happened is never shown.
                          </small>
                        </span>
                      </label>
                      <label className="check">
                        <input
                          type="checkbox"
                          checked={consent.acb}
                          onChange={(e) => setConsent({ ...consent, acb: e.target.checked })}
                        />
                        <span>
                          Pass it to the Anti-Corruption Bureau or the relevant vigilance office
                          <small>They will usually need to contact you for it to go anywhere.</small>
                        </span>
                      </label>
                      <label className="check">
                        <input
                          type="checkbox"
                          checked={consent.lawyer}
                          onChange={(e) => setConsent({ ...consent, lawyer: e.target.checked })}
                        />
                        <span>Show it to a lawyer working with us, for advice on your options</span>
                      </label>
                      <label className="check">
                        <input
                          type="checkbox"
                          checked={consent.press}
                          onChange={(e) => setConsent({ ...consent, press: e.target.checked })}
                        />
                        <span>
                          Share it with a journalist, without your name or contact
                          <small>We would ask you again before anything is printed.</small>
                        </span>
                      </label>
                      <label className="check">
                        <input
                          type="checkbox"
                          checked={consent.publish}
                          onChange={(e) => setConsent({ ...consent, publish: e.target.checked })}
                        />
                        <span>
                          Ask me later whether this can be published on the public record
                          <small>Never published without asking you first.</small>
                        </span>
                      </label>
                    </fieldset>
                  </div>

                  <div className="field wide">
                    <label className="check">
                      <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                      <span>
                        This is true to the best of my knowledge, and I understand this site cannot investigate or
                        guarantee any outcome.
                      </span>
                    </label>
                  </div>
                </div>

                <div className="actions">
                  <button className="btn" type="submit">
                    File privately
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
              <h2>Filed. Keep this code.</h2>
              <p className="sub">Written down nowhere else</p>
              <div className="code">{done.record.code}</div>
              <div className="warn">
                This code is the only way to check your filing later. It is not emailed and it cannot be recovered — if
                you lose it, the filing stays in the system but you can no longer reach it. Write it on paper now.
              </div>
              <p>
                Filed on {dayLabel(done.record.ts)}.{" "}
                {routed.length
                  ? `You have allowed it to be shown to ${routed.join(", ")}. `
                  : "You have not allowed it to be shown to anyone outside the review team. "}
                {done.record.contact
                  ? "We can reach you on the contact you gave."
                  : "You left no contact, so nobody can follow up — the filing stands as a record only."}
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
                  File another
                </button>
              </div>
            </section>
          ) : null}
        </div>

        <section className="stub">
          <h2>Check a filing you made</h2>
          <p className="sub">Enter the code you were given</p>
          <div className="lookup">
            <div className="field">
              <label htmlFor="q-code">Case code</label>
              <input
                id="q-code"
                placeholder="PVT-7K3M-2QX9"
                autoComplete="off"
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value)}
              />
            </div>
            <button className="btn" onClick={runLookup}>
              Look it up
            </button>
          </div>

          {lookup ? (
            <div className="result">
              {lookup.message ? (
                <p>
                  <strong>{lookup.message}</strong>
                </p>
              ) : lookup.found ? (
                <>
                  <span className="status">{lookup.found.status}</span>
                  <dl>
                    <dt>Code</dt><dd>{lookup.found.code}</dd>
                    <dt>Filed</dt><dd>{dayLabel(lookup.found.ts)}</dd>
                    <dt>Office</dt>
                    <dd>
                      {lookup.found.area}, {lookup.found.city} · {lookup.found.state}
                    </dd>
                    <dt>Department</dt><dd>{lookup.found.dept}</dd>
                    <dt>Amount</dt>
                    <dd>
                      {rupees(lookup.found.amount)} · {OUTCOMES[lookup.found.outcome]}
                    </dd>
                    <dt>Proof</dt>
                    <dd>
                      {lookup.found.atts
                        ? `${lookup.found.atts} image${lookup.found.atts > 1 ? "s" : ""} stored`
                        : "None"}
                    </dd>
                    <dt>Contact</dt><dd>{lookup.found.contact ? "Given" : "None — anonymous"}</dd>
                    <dt>May be shown to</dt>
                    <dd>
                      {[
                        lookup.found.consent.acb && "Anti-Corruption Bureau",
                        lookup.found.consent.lawyer && "Lawyer",
                        lookup.found.consent.press && "Journalist",
                      ]
                        .filter(Boolean)
                        .join(", ") || "Nobody outside the review team"}
                    </dd>
                  </dl>
                  <button className="btn-ghost" onClick={() => withdraw(lookup.found!)}>
                    Withdraw this filing
                  </button>
                </>
              ) : (
                <p>
                  <strong>No filing on this device carries that code.</strong> Check the letters again — codes never
                  contain the digit 0 or the letter O. A filing made in a different browser or on another device cannot
                  be reached from here.
                </p>
              )}
            </div>
          ) : null}
        </section>
      </main>

      <footer>
        <div className="wrap">
          <p>
            <strong>Staying safe on a shared device.</strong> This page keeps nothing visible once you close it, but
            your browser keeps a history. Use a private window, or clear history afterwards. The red button at the top
            leaves this page immediately.
          </p>
          <p>
            <strong>In this prototype</strong>, private filings are stored only in your own browser and are not visible
            to anyone else, including other people using this page. A real deployment must encrypt them on a server
            that the public site cannot read.
          </p>
          <p>
            <strong>If you are being threatened</strong>, this is not the place to start. Call the police helpline on
            112, or your state Anti-Corruption Bureau. This site cannot protect anyone.
          </p>
          <p>
            <button className="btn-ghost" onClick={wipe}>
              Delete every private filing on this device
            </button>
          </p>
        </div>
      </footer>
    </div>
  );
}
