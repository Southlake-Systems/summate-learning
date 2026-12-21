"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { X } from "lucide-react";

const VARIANTS = {
  primary: "bg-action text-white hover:bg-action-hover",
  secondary: "border border-line-strong bg-surface text-ink hover:bg-mist",
  quiet: "text-action hover:bg-mist",
  danger: "bg-danger text-white hover:brightness-90",
  "danger-quiet": "text-danger hover:bg-danger-soft",
};

export type ButtonVariant = keyof typeof VARIANTS;

const buttonClass = (variant: ButtonVariant, small: boolean, extra = "") =>
  `inline-flex shrink-0 items-center justify-center gap-2 rounded-control font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-55 ${
    small ? "min-h-9 px-3 text-small" : "min-h-10 px-4 text-[15px]"
  } ${VARIANTS[variant]} ${extra}`;

export function Button({
  variant = "secondary",
  small = false,
  className,
  type = "button",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; small?: boolean }) {
  return <button type={type} className={buttonClass(variant, small, className)} {...props} />;
}

export function ButtonLink({
  variant = "secondary",
  small = false,
  className,
  ...props
}: React.ComponentProps<typeof Link> & { variant?: ButtonVariant; small?: boolean }) {
  return <Link className={buttonClass(variant, small, className)} {...props} />;
}

/** Label, help and error around any single control. */
export function Field({
  label,
  help,
  error,
  optional,
  count,
  className = "",
  children,
}: {
  label: string;
  help?: React.ReactNode;
  error?: string;
  optional?: boolean;
  /** Shows "12 of 90". Going over is allowed but flagged. */
  count?: { value: number; max: number };
  className?: string;
  children: (props: { id: string; "aria-describedby"?: string; "aria-invalid"?: boolean }) => React.ReactNode;
}) {
  const id = useId();
  const over = count && count.value > count.max;
  const describedBy = [help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="font-semibold">
          {label}
          {optional && <span className="ml-1.5 font-normal text-muted">(optional)</span>}
        </label>
        {count && (
          <span className={`text-small tabular-nums ${over ? "font-semibold text-attention-ink" : "text-muted"}`}>
            {count.value} of {count.max}
          </span>
        )}
      </div>
      {children({ id, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })}
      {help && <p id={`${id}-help`} className="mt-1.5 text-small text-muted">{help}</p>}
      {error && <p id={`${id}-error`} className="mt-1.5 text-small font-semibold text-danger">{error}</p>}
    </div>
  );
}

type FieldProps = Omit<React.ComponentProps<typeof Field>, "children">;

export function TextField({
  label, help, error, optional, count, className, value, onChange, ...input
}: FieldProps & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> & {
  value: string | number;
  onChange: (value: string) => void;
}) {
  return (
    <Field {...{ label, help, error, optional, count, className }}>
      {(a11y) => <input {...input} {...a11y} className="control" value={value} onChange={(e) => onChange(e.target.value)} />}
    </Field>
  );
}

export function TextArea({
  label, help, error, optional, count, className, value, onChange, rows = 3, ...input
}: FieldProps & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange" | "value"> & {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field {...{ label, help, error, optional, count, className }}>
      {(a11y) => (
        <textarea {...input} {...a11y} rows={rows} className="control" value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </Field>
  );
}

/** A value saved before the choices existed stays selectable, so opening a form never changes data. */
export function SelectField({
  label, help, error, optional, className, value, onChange, options, placeholder,
}: FieldProps & {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
}) {
  const all = value && !options.includes(value) ? [value, ...options] : options;
  return (
    <Field {...{ label, help, error, optional, className }}>
      {(a11y) => (
        <select {...a11y} className="control" value={value} onChange={(e) => onChange(e.target.value)}>
          {(placeholder || !value) && <option value="">{placeholder ?? "Choose one"}</option>}
          {all.map((option) => <option key={option}>{option}</option>)}
        </select>
      )}
    </Field>
  );
}

/** For choices whose consequences need explaining. */
export function ChoiceField<T extends string>({
  label, value, onChange, options, className = "",
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string; help?: string }[];
  className?: string;
}) {
  const name = useId();
  return (
    <fieldset className={className}>
      <legend className="mb-1.5 font-semibold">{label}</legend>
      <div className="divide-y divide-line overflow-hidden rounded-control border border-line-strong">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer gap-3 bg-surface px-3 py-2.5 hover:bg-canvas has-[:checked]:bg-mist"
          >
            <input
              type="radio"
              name={name}
              className="mt-1 h-4 w-4 shrink-0 accent-[var(--action)]"
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span>
              <span className="font-semibold">{option.label}</span>
              {option.help && <span className="block text-small text-muted">{option.help}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Switch({
  label, help, checked, onChange, disabled, hideLabel = false,
}: {
  label: string;
  help?: React.ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  hideLabel?: boolean;
}) {
  return (
    <label className={`flex items-start gap-3 ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input
          type="checkbox"
          role="switch"
          className="peer h-6 w-10 cursor-[inherit] appearance-none rounded-full bg-line-strong transition-colors checked:bg-action"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white transition-transform peer-checked:translate-x-4"
        />
      </span>
      <span className={hideLabel ? "sr-only" : ""}>
        <span className="font-semibold">{label}</span>
        {help && <span className="block text-small text-muted">{help}</span>}
      </span>
    </label>
  );
}

/** Short items such as skills. Enter or comma adds, and pasted commas are split. */
export function TagsField({
  label, help, optional, error, value, onChange, placeholder,
}: FieldProps & { value: string[]; onChange: (value: string[]) => void; placeholder?: string }) {
  const [draft, setDraft] = useState("");
  function add(text: string) {
    const next = [...value];
    for (const part of text.split(",")) {
      const item = part.trim();
      if (item && !next.some((v) => v.toLowerCase() === item.toLowerCase())) next.push(item);
    }
    onChange(next);
    setDraft("");
  }
  return (
    <Field {...{ label, help, optional, error }}>
      {(a11y) => (
        <div className="control flex flex-wrap items-center gap-1.5 !px-2 py-1.5 focus-within:outline focus-within:outline-2 focus-within:outline-action">
          {value.map((item) => (
            <span key={item} className="inline-flex items-center rounded-md bg-mist pl-2 text-small font-medium">
              {item}
              <button
                type="button"
                className="ml-0.5 grid h-7 w-7 place-items-center rounded-md text-muted hover:text-danger"
                aria-label={`Remove ${item}`}
                onClick={() => onChange(value.filter((v) => v !== item))}
              >
                <X size={14} aria-hidden="true" />
              </button>
            </span>
          ))}
          <input
            {...a11y}
            className="min-h-7 min-w-[9rem] flex-1 bg-transparent px-1 outline-none"
            value={draft}
            placeholder={placeholder}
            onChange={(e) => (e.target.value.includes(",") ? add(e.target.value) : setDraft(e.target.value))}
            onBlur={() => draft && add(draft)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add(draft);
              } else if (e.key === "Backspace" && !draft && value.length) {
                onChange(value.slice(0, -1));
              }
            }}
          />
        </div>
      )}
    </Field>
  );
}

/** Longer items, one per line, so a list can be pasted straight in from a document. */
export function LinesField({
  value, onChange, rows = 5, help, ...props
}: FieldProps & { value: string[]; onChange: (value: string[]) => void; rows?: number }) {
  const filled = value.filter((v) => v.trim()).length;
  return (
    <TextArea
      {...props}
      rows={rows}
      value={value.join("\n")}
      onChange={(text) => onChange(text.split("\n"))}
      help={help ?? `One per line. ${filled} ${filled === 1 ? "item" : "items"}.`}
    />
  );
}

/** Raw lines while typing, clean list on save. */
export const cleanLines = (lines: string[]) => lines.map((l) => l.replace(/^[-•*]\s+/, "").trim()).filter(Boolean);
