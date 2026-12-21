"use client";

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import { ApiError, firstError } from "@/lib/api";
import { Button } from "./controls";
import { Notice } from "./display";

/* ---------- Confirm and toast, provided once by the shell ---------- */

type ConfirmOptions = { title: string; body: string; confirm: string; cancel?: string; danger?: boolean };
type Feedback = { toast: (message: string) => void; confirm: (options: ConfirmOptions) => Promise<boolean> };

const FeedbackContext = createContext<Feedback | null>(null);

export function useFeedback() {
  const value = useContext(FeedbackContext);
  if (!value) throw new Error("useFeedback needs FeedbackProvider");
  return value;
}

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const [message, setMessage] = useState<{ text: string; key: number } | null>(null);
  const [asking, setAsking] = useState<(ConfirmOptions & { resolve: (ok: boolean) => void }) | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  const toast = useCallback((text: string) => setMessage({ text, key: Date.now() }), []);
  const confirm = useCallback(
    (options: ConfirmOptions) => new Promise<boolean>((resolve) => setAsking({ ...options, resolve })),
    [],
  );

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 5000);
    return () => clearTimeout(timer);
  }, [message]);

  useEffect(() => {
    if (asking) dialog.current?.showModal();
  }, [asking]);

  function answer(ok: boolean) {
    dialog.current?.close();
    asking?.resolve(ok);
    setAsking(null);
  }

  return (
    <FeedbackContext.Provider value={{ toast, confirm }}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-5 z-50 flex justify-center">
        {message && (
          <p key={message.key} className="pointer-events-auto flex items-center gap-2 rounded-control bg-ink px-4 py-3 font-medium text-white">
            <Check size={17} aria-hidden="true" className="text-live" />
            {message.text}
          </p>
        )}
      </div>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="w-[min(440px,calc(100vw-32px))] rounded-panel bg-surface p-6 text-ink"
        onCancel={(e) => {
          e.preventDefault();
          answer(false);
        }}
      >
        {asking && (
          <>
            <h2 id={titleId} className="font-display text-section">{asking.title}</h2>
            <p className="mt-2 text-body">{asking.body}</p>
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <Button autoFocus onClick={() => answer(false)}>{asking.cancel ?? "Cancel"}</Button>
              <Button variant={asking.danger ? "danger" : "primary"} onClick={() => answer(true)}>{asking.confirm}</Button>
            </div>
          </>
        )}
      </dialog>
    </FeedbackContext.Provider>
  );
}

/* ---------- Editor sheet ---------- */

/**
 * Every create and edit form opens in this. It keeps the list behind it in place,
 * holds Save in view, and warns before losing unsaved changes.
 */
export function EditorSheet({
  title, intro, saveLabel, dirty, onSave, onClose, children, extra,
}: {
  title: string;
  intro?: React.ReactNode;
  saveLabel: string;
  dirty: boolean;
  /** Throw to keep the sheet open and show the error. */
  onSave: () => Promise<void>;
  onClose: () => void;
  children: (errors: Record<string, string>) => React.ReactNode;
  /** Secondary action on the left of the footer, for example Delete. */
  extra?: React.ReactNode;
}) {
  const { confirm } = useFeedback();
  const ref = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});

  useEffect(() => {
    const node = ref.current;
    if (node && !node.open) node.showModal();
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function requestClose() {
    if (busy) return;
    if (dirty) {
      const leave = await confirm({
        title: "Discard your changes?",
        body: "You have changes that haven't been saved.",
        confirm: "Discard changes",
        cancel: "Keep editing",
        danger: true,
      });
      if (!leave) return;
    }
    onClose();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setFields({});
    try {
      await onSave();
    } catch (err) {
      if (err instanceof ApiError) {
        setFields(
          Object.fromEntries(
            Object.entries(err.fields).map(([key, value]) => [key, Array.isArray(value) ? String(value[0]) : String(value)]),
          ),
        );
      }
      setError(firstError(err));
      body.current?.scrollTo({ top: 0 });
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className="sheet bg-surface p-0 text-ink"
      onCancel={(e) => {
        e.preventDefault();
        requestClose();
      }}
    >
      <form onSubmit={submit} className="flex h-full flex-col">
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 id={titleId} className="font-display text-[22px] font-semibold leading-tight tracking-[-0.015em]">{title}</h2>
            {intro && <p className="mt-1 break-words text-small text-muted">{intro}</p>}
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={requestClose}
            className="-mr-2 grid h-10 w-10 shrink-0 place-items-center rounded-control text-body hover:bg-mist"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div ref={body} className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {error && <div className="mb-5"><Notice tone="danger" title="Not saved">{error}</Notice></div>}
          {children(fields)}
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-canvas px-5 py-3 sm:px-6">
          {extra && <div className="mr-auto">{extra}</div>}
          <Button onClick={requestClose} disabled={busy}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={busy}>{busy ? "Saving…" : saveLabel}</Button>
        </div>
      </form>
    </dialog>
  );
}
