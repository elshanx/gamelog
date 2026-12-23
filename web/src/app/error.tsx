"use client";

import { buttonClass } from "@/components/class-names";
import { NarrowColumn } from "@/components/narrow-column";

export default function ErrorPage({ retry }: { error: Error; retry: () => void }) {
  return (
    <NarrowColumn title="Something went wrong">
      <p role="alert">This page could not load. Try again in a moment.</p>
      <button type="button" onClick={() => retry()} className={buttonClass("primary")}>
        Try again
      </button>
    </NarrowColumn>
  );
}
