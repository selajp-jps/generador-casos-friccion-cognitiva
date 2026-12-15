"use client";

import type { ChangeEvent } from "react";

export interface Option {
  value: string;
  label: string;
  description?: string;
}

export function TextField({
  id,
  label,
  hint,
  value,
  onChange,
  required = true,
  placeholder,
}: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && <p className="hint">{hint}</p>}
      <input
        id={id}
        type="text"
        value={value}
        placeholder={placeholder}
        required={required}
        onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
      />
    </div>
  );
}

export function TextAreaField({
  id,
  label,
  hint,
  value,
  onChange,
  required = true,
  placeholder,
  rows = 4,
}: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && <p className="hint">{hint}</p>}
      <textarea
        id={id}
        value={value}
        placeholder={placeholder}
        required={required}
        rows={rows}
        onChange={(e: ChangeEvent<HTMLTextAreaElement>) => onChange(e.target.value)}
      />
    </div>
  );
}

export function ChoiceGroup({
  name,
  label,
  hint,
  options,
  value,
  onChange,
}: {
  name: string;
  label: string;
  hint?: string;
  options: readonly Option[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="field">
      <label>{label}</label>
      {hint && <p className="hint">{hint}</p>}
      <div className="choice-grid">
        {options.map((opt) => (
          <label
            key={opt.value}
            className={`choice-option${value === opt.value ? " selected" : ""}`}
          >
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={value === opt.value}
              onChange={() => onChange(opt.value)}
            />
            <span>
              <span className="choice-label">{opt.label}</span>
              {opt.description && (
                <span className="choice-desc"> — {opt.description}</span>
              )}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}

export function CheckboxGroup({
  label,
  hint,
  options,
  values,
  onChange,
  max,
}: {
  label: string;
  hint?: string;
  options: readonly Option[];
  values: string[];
  onChange: (values: string[]) => void;
  max?: number;
}) {
  function toggle(value: string) {
    if (values.includes(value)) {
      onChange(values.filter((v) => v !== value));
    } else {
      if (max && values.length >= max) return;
      onChange([...values, value]);
    }
  }

  return (
    <div className="field">
      <label>{label}</label>
      {hint && <p className="hint">{hint}</p>}
      <div className="choice-grid">
        {options.map((opt) => {
          const checked = values.includes(opt.value);
          const disabled = !checked && !!max && values.length >= max;
          return (
            <label
              key={opt.value}
              className={`choice-option${checked ? " selected" : ""}`}
              style={disabled ? { opacity: 0.5, cursor: "not-allowed" } : undefined}
            >
              <input
                type="checkbox"
                checked={checked}
                disabled={disabled}
                onChange={() => toggle(opt.value)}
              />
              <span className="choice-label">{opt.label}</span>
            </label>
          );
        })}
      </div>
    </div>
  );
}

export function SimpleCheckbox({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="checkbox-row" htmlFor={id}>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span>{label}</span>
    </label>
  );
}
