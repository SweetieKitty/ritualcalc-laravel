import type { FormEvent, RefObject } from 'react';
import {
  COFFIN_CATALOG,
  COFFIN_MATERIALS,
  EXTRA_OPTIONS_CATALOG,
  PRICING_RULES,
  type CoffinMaterial,
  type ExtraOptionKey,
  type ValidationErrors,
} from '../shared/funeralTypes.ts';
import { formatCurrencyUah } from '../utils/formatters.ts';

export interface ClientDraft {
  name: string;
  age: string;
}

export interface CalculatorFormValues {
  clients: ClientDraft[];
  coffinMaterial: CoffinMaterial;
  selectedExtras: ExtraOptionKey[];
  quantity: number;
}

interface CalculatorFormProps {
  values: CalculatorFormValues;
  errors: ValidationErrors;
  isSubmitting: boolean;
  livePreviewTotal: number | null;
  ageInputRef: RefObject<HTMLInputElement | null>;
  onQuantityChange: (nextQuantity: number) => void;
  onClientChange: (index: number, patch: Partial<ClientDraft>) => void;
  onMaterialChange: (material: CoffinMaterial) => void;
  onToggleExtra: (key: ExtraOptionKey, checked: boolean) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
}

export function CalculatorForm({
  values,
  errors,
  isSubmitting,
  livePreviewTotal,
  ageInputRef,
  onQuantityChange,
  onClientChange,
  onMaterialChange,
  onToggleExtra,
  onSubmit,
}: CalculatorFormProps) {
  return (
    <section
      aria-labelledby="calculator-heading"
      className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
    >
      <div className="mb-6 border-b border-slate-200 pb-4">
        <h2
          id="calculator-heading"
          className="font-display text-2xl font-bold text-slate-900"
        >
          Параметри замовлення
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Вкажіть кількість місць, дані кожного клієнта та оберіть комплектацію.
        </p>
      </div>

      <form onSubmit={onSubmit} noValidate className="space-y-6">
        {errors.general ? (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {errors.general}
          </div>
        ) : null}

        <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <label
              htmlFor="order-quantity"
              className="block text-sm font-semibold text-slate-900"
            >
              Кількість місць
            </label>
            <p className="mt-0.5 text-xs text-slate-600">
              Від 2 місць діє знижка −15% за «опт» · Окреме поле імені та віку для кожного
            </p>
          </div>

          <div className="flex flex-col items-start sm:items-end">
            <div className="flex min-h-11 w-36 items-stretch overflow-hidden rounded-lg border border-slate-300 bg-white">
              <button
                type="button"
                aria-label="Зменшити кількість місць"
                onClick={() =>
                  onQuantityChange(
                    Math.max(PRICING_RULES.MIN_QUANTITY, values.quantity - 1),
                  )
                }
                disabled={values.quantity <= PRICING_RULES.MIN_QUANTITY}
                className="flex w-10 items-center justify-center border-r border-slate-200 text-base font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                −
              </button>
              <input
                id="order-quantity"
                name="quantity"
                type="number"
                min={PRICING_RULES.MIN_QUANTITY}
                max={PRICING_RULES.MAX_QUANTITY}
                value={values.quantity}
                onChange={(e) => {
                  const parsed = Number.parseInt(e.target.value, 10);
                  if (!Number.isNaN(parsed)) {
                    onQuantityChange(parsed);
                  }
                }}
                className="w-full bg-transparent text-center font-mono text-sm font-semibold tabular-nums text-slate-900 focus:outline-none"
              />
              <button
                type="button"
                aria-label="Збільшити кількість місць"
                onClick={() =>
                  onQuantityChange(
                    Math.min(PRICING_RULES.MAX_QUANTITY, values.quantity + 1),
                  )
                }
                disabled={values.quantity >= PRICING_RULES.MAX_QUANTITY}
                className="flex w-10 items-center justify-center border-l border-slate-200 text-base font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                +
              </button>
            </div>
            {errors.quantity ? (
              <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                {errors.quantity}
              </p>
            ) : null}
          </div>
        </div>

        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-slate-900">
            Дані клієнтів ({values.clients.length}{' '}
            {values.clients.length === 1 ? 'місце' : values.clients.length < 5 ? 'місця' : 'місць'})
          </legend>

          <div
            data-testid="client-holders-list"
            className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white"
          >
            {values.clients.map((client, idx) => {
              const slotErr = errors.clients?.[idx];
              const ageError =
                slotErr?.age ?? (idx === 0 ? errors.age : undefined);
              const nameError =
                slotErr?.name ?? (idx === 0 ? errors.clientName : undefined);

              return (
                <div
                  key={idx}
                  data-testid={`client-holder-${idx}`}
                  className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-12"
                >
                  <div className="sm:col-span-8">
                    <label
                      htmlFor={`client-name-${idx}`}
                      className="block text-xs font-semibold text-slate-700"
                    >
                      {values.clients.length > 1
                        ? `Клієнт №${idx + 1} — Імʼя або позивний`
                        : 'Клієнт або позивний'}
                    </label>
                    <input
                      id={`client-name-${idx}`}
                      name={`clients[${idx}].name`}
                      type="text"
                      maxLength={80}
                      value={client.name}
                      onChange={(e) =>
                        onClientChange(idx, { name: e.target.value })
                      }
                      placeholder={
                        idx === 0
                          ? 'Напр., Пан Микола (необовʼязково)'
                          : `Клієнт №${idx + 1} (необовʼязково)`
                      }
                      className="mt-1.5 block w-full min-h-11 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                    {nameError ? (
                      <p
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-red-700"
                      >
                        {nameError}
                      </p>
                    ) : null}
                  </div>

                  <div className="sm:col-span-4">
                    <label
                      htmlFor={`client-age-${idx}`}
                      className="block text-xs font-semibold text-slate-700"
                    >
                      {values.clients.length > 1
                        ? `Вік №${idx + 1}`
                        : 'Вік клієнта'}
                    </label>
                    <input
                      ref={idx === 0 ? ageInputRef : undefined}
                      id={`client-age-${idx}`}
                      name={`clients[${idx}].age`}
                      type="number"
                      inputMode="numeric"
                      min={PRICING_RULES.MIN_AGE}
                      max={PRICING_RULES.MAX_AGE}
                      value={client.age}
                      onChange={(e) =>
                        onClientChange(idx, { age: e.target.value })
                      }
                      aria-invalid={Boolean(ageError)}
                      aria-describedby={
                        ageError
                          ? `client-age-error-${idx}`
                          : `client-age-hint-${idx}`
                      }
                      placeholder="18–100"
                      className={`mt-1.5 block w-full min-h-11 rounded-lg border bg-white px-3.5 py-2 font-mono text-sm tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 ${
                        ageError
                          ? 'border-red-500 focus:border-red-600 focus:ring-red-600'
                          : 'border-slate-300 focus:border-slate-900 focus:ring-slate-900'
                      }`}
                    />
                    {ageError ? (
                      <p
                        id={`client-age-error-${idx}`}
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-red-700"
                      >
                        {ageError}
                      </p>
                    ) : (
                      <p
                        id={`client-age-hint-${idx}`}
                        className="mt-1 text-xs text-slate-500"
                      >
                        18–100 р. · 70+ дає −10%
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-slate-900">
            Матеріал труни та пакування
          </legend>
          <div className="divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200">
            {COFFIN_MATERIALS.map((materialKey) => {
              const option = COFFIN_CATALOG[materialKey];
              const isSelected = values.coffinMaterial === materialKey;
              return (
                <label
                  key={materialKey}
                  htmlFor={`coffin-${materialKey}`}
                  className={`flex min-h-14 cursor-pointer items-center justify-between gap-4 px-4 py-3 transition-colors ${
                    isSelected
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-start gap-3">
                    <input
                      id={`coffin-${materialKey}`}
                      type="radio"
                      name="coffinMaterial"
                      value={materialKey}
                      checked={isSelected}
                      onChange={() => onMaterialChange(materialKey)}
                      className="mt-1 h-4 w-4 accent-slate-900 cursor-pointer"
                    />
                    <span>
                      <span className="block text-sm font-semibold">
                        {option.label}
                      </span>
                      <span
                        className={`block text-xs ${
                          isSelected ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {option.subtitle}
                      </span>
                    </span>
                  </span>
                  <span className="font-mono text-sm font-semibold tabular-nums whitespace-nowrap shrink-0">
                    {formatCurrencyUah(option.price)}
                  </span>
                </label>
              );
            })}
          </div>
          {errors.coffinMaterial ? (
            <p role="alert" className="text-xs font-medium text-red-700">
              {errors.coffinMaterial}
            </p>
          ) : null}
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-slate-900">
            Додаткові опції та спецпослуги
          </legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {EXTRA_OPTIONS_CATALOG.map((option) => {
              const checked = values.selectedExtras.includes(option.key);
              const isAmber = option.tone === 'amber';
              return (
                <label
                  key={option.key}
                  htmlFor={`opt-${option.key}`}
                  className={`flex min-h-14 cursor-pointer items-start justify-between gap-3 rounded-lg border p-3.5 transition-colors ${
                    checked
                      ? isAmber
                        ? 'border-amber-700 bg-amber-50/60'
                        : 'border-slate-900 bg-slate-50'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-start gap-3">
                    <input
                      id={`opt-${option.key}`}
                      name={`extra_${option.key}`}
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        onToggleExtra(option.key, e.target.checked)
                      }
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-slate-900 cursor-pointer"
                    />
                    <span>
                      <span className="block text-sm font-semibold text-slate-900">
                        {option.label}
                      </span>
                      <span className="mt-0.5 block text-xs leading-snug text-slate-500">
                        {option.subtitle}
                      </span>
                    </span>
                  </span>
                  <span
                    className={`font-mono text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                      isAmber ? 'text-amber-800' : 'text-slate-700'
                    }`}
                  >
                    +{formatCurrencyUah(option.price)}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="flex flex-col gap-4 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="block text-xs text-slate-500">
              Попередня оцінка за поточними параметрами
            </span>
            <span className="font-mono text-lg font-semibold tabular-nums text-slate-900">
              {livePreviewTotal !== null
                ? formatCurrencyUah(livePreviewTotal)
                : 'Заповніть вік (18–100) для всіх місць'}
            </span>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 cursor-pointer"
          >
            {isSubmitting
              ? 'Оформлення чеку...'
              : 'Розрахувати та оформити чек'}
          </button>
        </div>
      </form>
    </section>
  );
}
