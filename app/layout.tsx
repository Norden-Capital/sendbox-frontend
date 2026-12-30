import type { Metadata } from "next";
import { DarkCanvas } from "@/components/entry/darkCanvas";
import { PhoneCheck } from "@/components/entry/phoneCheck";
import { scrollbarStyles } from "@/lib/scrollbar";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "SENDBOX", template: "%s | SENDBOX" },
  description:
    "Email templates, campaigns, sending and deliverability in one place.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`}>
      <head>
        <PhoneCheck />
        <style>{scrollbarStyles}</style>
      </head>
      <body className="min-h-full flex flex-col">
        {/* So that the moment before a page is drawn is never white. */}
        <DarkCanvas />
        {children}
      </body>
    </html>
  );
}
