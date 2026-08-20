import type { Metadata } from "next";
import RtiPage from "@/components/rti/RtiPage";

export const metadata: Metadata = {
  title: "File an RTI — Bina Raseed",
  description:
    "Write a Right to Information application that moves a stuck file. Built in your browser, stored nowhere, sent by you.",
};

export default function Page() {
  return <RtiPage />;
}
