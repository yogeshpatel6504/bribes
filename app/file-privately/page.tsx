import type { Metadata } from "next";
import PrivateFilingPage from "@/components/private/PrivateFilingPage";

export const metadata: Metadata = {
  title: "File privately — Bina Raseed",
  description: "Tell us what happened without publishing it. Read only by the review team, never listed.",
};

export default function Page() {
  return <PrivateFilingPage />;
}
