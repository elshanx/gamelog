"use client";

import { useId, useState, useSyncExternalStore, type FormEvent } from "react";
import { FormError } from "@/components/form-error";
import { RemoveLog } from "@/components/remove-log";
import { ToneIcon } from "@/components/tone-icon";
import { formatDate } from "@/lib/format";
import type { SavedLog } from "./draft";
import { HeartInput } from "./heart-input";
import { ReviewField, SaveButton } from "./log-fields";
import { StatusPicker } from "./status-picker";
import { useDraft } from "./use-draft";
import { useLogActions } from "./use-log-actions";

type LogFormProps = { slug: string; name: string; draftKey: string; log: SavedLog };

const PICK_STATUS = "Choose Played, Playing or Backlog first.";

const neverChanges = () => () => undefined;

function StateLine({ log, dirty }: { log: NonNullable<SavedLog>; dirty: boolean }) {
  return (
    <p className={`mt-2 text-center text-xs ${dirty ? "text-warning" : "text-mute"}`}>
      {dirty && <ToneIcon tone="warning" />}
      {dirty ? "Unsaved changes" : `In your diary since ${formatDate(log.createdAt)}`}
    </p>
  );
}

export function LogForm({ slug, name, draftKey, log }: LogFormProps) {
  const id = useId();
  const hydrated = useSyncExternalStore(neverChanges, () => true, () => false);
  const { values, dirty, stale, edit, discard } = useDraft(draftKey, log);
  const { error, done, pending, run } = useLogActions(slug, draftKey, log);
  const [unpicked, setUnpicked] = useState(false);
  const saved = done?.type === "save" && !dirty;
  const removed = done?.type === "remove" && !log;
  const backlog = values.status === "backlog";

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    if (!values.status) {
      setUnpicked(true);
      event.currentTarget.querySelector<HTMLInputElement>('input[type="radio"]')?.focus();
      return;
    }
    run({ type: "save", values });
  }

  return (
    <>
      <form className="grid grid-cols-1 gap-2" aria-labelledby={`${id}-title`} onSubmit={submit}>
        <h2 id={`${id}-title`} className="sr-only">
          Your log
        </h2>
        {stale && (
          <div role="status" className="rounded-field bg-panel px-3 pt-2 ring-1 ring-warning">
            <p>
              <span className="text-warning">
                <ToneIcon tone="warning" />
              </span>
              Your saved log changed somewhere else. This is your unsaved draft.
            </p>
            <button type="button" className="link min-h-11 cursor-pointer font-semibold" onClick={discard}>
              Use the saved one
            </button>
          </div>
        )}
        <StatusPicker
          value={values.status}
          onChange={(status) => {
            setUnpicked(false);
            edit({ status });
          }}
        />
        <HeartInput
          value={values.rating}
          disabled={backlog}
          onChange={(rating) => edit({ rating, status: values.status ?? (rating ? "played" : null) })}
        />
        <ReviewField id={`${id}-review`} value={values.review} onChange={(review) => edit({ review })} />
        <FormError message={unpicked && !values.status ? PICK_STATUS : error} />
        <SaveButton pending={pending} saved={saved} existing={log !== null} ready={hydrated} />
        <p role="status" className="text-center text-xs text-success empty:-mt-2">
          {(saved || removed) && <ToneIcon tone="success" />}
          {saved && `${name} is in your diary.`}
          {removed && `${name} is out of your diary.`}
        </p>
      </form>
      {log && (
        <>
          <RemoveLog
            hasReview={Boolean(log.review || values.review)}
            pending={pending}
            onRemove={() => run({ type: "remove" })}
          />
          <StateLine log={log} dirty={dirty} />
        </>
      )}
    </>
  );
}
