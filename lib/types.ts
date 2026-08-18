export type Outcome = "paid" | "refused-got" | "refused-denied" | "asked";

export type Report = {
  id: string;
  ref: string;
  state: string;
  city: string;
  area: string;
  dept: string;
  service: string;
  amount: number;
  month: string;
  delay: string;
  outcome: Outcome;
  story: string;
  ts: number;
  same: number;
  /** Set by a human moderator, never by a rule. Only a verified report can raise money. */
  verified: boolean;
  goal: number;
  raised: number;
  atts: number;
  demo?: boolean;
};

export type PrivateConsent = {
  stats: boolean;
  acb: boolean;
  lawyer: boolean;
  press: boolean;
  publish: boolean;
};

export type PrivateFiling = {
  code: string;
  state: string;
  city: string;
  area: string;
  dept: string;
  service: string;
  amount: number;
  month: string;
  workStatus: string;
  outcome: Outcome;
  story: string;
  contact: string;
  callWhen: string;
  consent: PrivateConsent;
  atts: number;
  status: string;
  ts: number;
};

export type LegalRequest = {
  code: string;
  state: string;
  city: string;
  dept: string;
  lang: string;
  need: string;
  pay: string;
  urgency: string;
  caseRef: string;
  story: string;
  contact: string;
  callWhen: string;
  status: string;
  ts: number;
};
