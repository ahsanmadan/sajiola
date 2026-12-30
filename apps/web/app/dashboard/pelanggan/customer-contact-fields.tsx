"use client";

import { DashboardSelect } from "../components/dashboard-select";
import type { CustomerContactFields as ContactValues } from "./customer-catalog";

type ContactField = keyof ContactValues;

export function CustomerContactFields({
  idPrefix,
  value,
  errors = {},
  onChange,
  dialog = false,
}: {
  idPrefix: string;
  value: ContactValues;
  errors?: Partial<Record<ContactField, string>>;
  onChange: (field: ContactField, value: string) => void;
  /** Kolom di dalam dialog 40 px, di halaman 32 px. */
  dialog?: boolean;
}) {
  const inputClassName = `${dialog ? "h-10" : "h-8 max-md:h-10"} rounded-[10px] border border-[#d8d8d8] bg-white px-3 text-sm text-ink outline-none focus:border-[#111] focus:ring-2 focus:ring-[#111]/10 max-md:text-base`;
  const fieldClassName = `mt-1.5 w-full ${inputClassName}`;

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="block text-[13px] font-medium text-ink" htmlFor={`${idPrefix}-first-name`}>
          Nama depan
          <input
            aria-describedby={errors.firstName ? `${idPrefix}-first-name-error` : undefined}
            aria-invalid={Boolean(errors.firstName)}
            autoComplete="given-name"
            className={fieldClassName}
            id={`${idPrefix}-first-name`}
            maxLength={80}
            onChange={(event) => onChange("firstName", event.target.value)}
            value={value.firstName}
          />
          {errors.firstName ? (
            <span className="mt-1 block text-xs text-[#a33535]" id={`${idPrefix}-first-name-error`} role="alert">
              {errors.firstName}
            </span>
          ) : null}
        </label>
        <label className="block text-[13px] font-medium text-ink" htmlFor={`${idPrefix}-last-name`}>
          Nama belakang
          <input
            aria-describedby={errors.lastName ? `${idPrefix}-last-name-error` : undefined}
            aria-invalid={Boolean(errors.lastName)}
            autoComplete="family-name"
            className={fieldClassName}
            id={`${idPrefix}-last-name`}
            maxLength={80}
            onChange={(event) => onChange("lastName", event.target.value)}
            value={value.lastName}
          />
          {errors.lastName ? (
            <span className="mt-1 block text-xs text-[#a33535]" id={`${idPrefix}-last-name-error`} role="alert">
              {errors.lastName}
            </span>
          ) : null}
        </label>
      </div>

      <label className="block text-[13px] font-medium text-ink" htmlFor={`${idPrefix}-email`}>
        Email
        <input
          aria-describedby={errors.email ? `${idPrefix}-email-error` : undefined}
          aria-invalid={Boolean(errors.email)}
          autoComplete="email"
          className={fieldClassName}
          id={`${idPrefix}-email`}
          maxLength={254}
          onChange={(event) => onChange("email", event.target.value)}
          type="email"
          value={value.email}
        />
        {errors.email ? (
          <span className="mt-1 block text-xs text-[#a33535]" id={`${idPrefix}-email-error`} role="alert">
            {errors.email}
          </span>
        ) : null}
      </label>

      <div>
        <label className="block text-[13px] font-medium text-ink" htmlFor={`${idPrefix}-phone`}>
          Nomor telepon
        </label>
        <div className="mt-1.5 flex min-w-0 gap-2">
          <DashboardSelect
            alignItemWithTrigger={false}
            className="w-[150px] shrink-0 max-md:!h-10"
            height={dialog ? 40 : 32}
            id={`${idPrefix}-phone-country`}
            label="Kode negara telepon"
            onChange={(nextValue) => onChange("phoneCountryCode", nextValue)}
            options={[{ value: "+62", label: "Indonesia (+62)" }]}
            value={value.phoneCountryCode}
          />
          <input
            aria-describedby={errors.phone ? `${idPrefix}-phone-error` : undefined}
            aria-invalid={Boolean(errors.phone)}
            autoComplete="tel-national"
            className={`min-w-0 flex-1 ${inputClassName}`}
            id={`${idPrefix}-phone`}
            inputMode="tel"
            maxLength={40}
            onChange={(event) => onChange("phone", event.target.value)}
            type="tel"
            value={value.phone}
          />
        </div>
        {errors.phone ? (
          <p className="mt-1 text-xs text-[#a33535]" id={`${idPrefix}-phone-error`} role="alert">
            {errors.phone}
          </p>
        ) : null}
      </div>
    </div>
  );
}
