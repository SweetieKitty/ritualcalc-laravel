import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  COFFIN_CATALOG,
  type FuneralOrderWithBreakdown,
} from '../shared/funeralTypes.ts';
import {
  formatCurrencyUah,
  formatOrderTimestamp,
  formatReceiptNumber,
} from '../utils/formatters.ts';

interface ReceiptPanelProps {
  receipt: FuneralOrderWithBreakdown | null;
  isLoading: boolean;
  isNewlyCreated: boolean;
}

export function ReceiptPanel({
  receipt,
  isLoading,
  isNewlyCreated,
}: ReceiptPanelProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyReceipt = async () => {
    if (!receipt) {
      return;
    }
    const clientsText = receipt.clients
      .map((person) => `${person.name} (${person.age} р.)`)
      .join(', ');
    const extrasText = receipt.breakdown.extraItems
      .map((item) => `${item.label}: +${formatCurrencyUah(item.amount)}`)
      .join('\n');

    const lines = [
      `Ритуальне бюро RitualCalc — Чек ${formatReceiptNumber(receipt.id)}`,
      `Клієнти (${receipt.quantity}): ${clientsText}`,
      `Матеріал труни: ${COFFIN_CATALOG[receipt.coffinMaterial].label}`,
      ...(extrasText ? [extrasText] : []),
      `Сума без знижок: ${formatCurrencyUah(receipt.breakdown.grossSubtotal)}`,
      `Знижка: −${formatCurrencyUah(receipt.discountAmount)} (${receipt.discountReason})`,
      `До сплати: ${formatCurrencyUah(receipt.totalCost)}`,
      `Вердикт: ${receipt.receiptNote}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <aside
      data-testid="receipt-panel"
      aria-labelledby="receipt-heading"
      className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
    >
      <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {isNewlyCreated
              ? 'Щойно оформлений кошторис'
              : 'Вибраний товарний чек'}
          </p>
          <h2
            id="receipt-heading"
            className="mt-0.5 font-display text-2xl font-bold text-slate-900"
          >
            {receipt
              ? `Чек ${formatReceiptNumber(receipt.id)}`
              : 'Кошторис похорону'}
          </h2>
        </div>

        {receipt ? (
          <button
            type="button"
            onClick={handleCopyReceipt}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                <span>Скопійовано</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Скопіювати чек</span>
              </>
            )}
          </button>
        ) : null}
      </div>

      {isLoading ? (
        <div className="space-y-4 py-6 animate-pulse" aria-busy="true">
          <div className="h-4 w-2/3 rounded bg-slate-200" />
          <div className="h-20 w-full rounded bg-slate-100" />
          <div className="h-4 w-full rounded bg-slate-100" />
          <div className="h-4 w-5/6 rounded bg-slate-100" />
          <div className="h-8 w-1/2 rounded bg-slate-200" />
        </div>
      ) : !receipt ? (
        <div className="py-10 text-center">
          <p className="text-sm font-medium text-slate-700">
            Ще не оформлено жодного чеку.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Заповніть форму ліворуч та натисніть «Розрахувати та оформити чек».
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          <div className="space-y-1.5 text-xs text-slate-600">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-mono tabular-nums text-slate-500">
                {receipt.quantity}{' '}
                {receipt.quantity === 1
                  ? 'місце'
                  : receipt.quantity < 5
                    ? 'місця'
                    : 'місць'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-slate-500">
                {formatOrderTimestamp(receipt.createdAt)}
              </span>
            </div>
            <p className="text-slate-800">
              {receipt.clients.map((person, index) => (
                <span key={index}>
                  {index > 0 ? (
                    <span aria-hidden="true" className="mx-1.5 text-slate-400">
                      ·
                    </span>
                  ) : null}
                  <span className="font-semibold text-slate-900">
                    {person.name}
                  </span>{' '}
                  <span className="font-mono tabular-nums text-slate-500">
                    ({person.age} р.)
                  </span>
                </span>
              ))}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3.5">
            <p className="text-xs font-medium text-slate-500">
              Висновок калькулятора
            </p>
            <p className="mt-1 font-display text-lg font-semibold leading-snug text-slate-900">
              «{receipt.receiptNote}»
            </p>
          </div>

          <dl className="divide-y divide-slate-200 text-sm">
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-slate-600">
                Труна ({COFFIN_CATALOG[receipt.coffinMaterial].label})
              </dt>
              <dd className="font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap shrink-0">
                {formatCurrencyUah(receipt.breakdown.coffinUnitCost)}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-slate-600">Базове копання ями</dt>
              <dd className="font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap shrink-0">
                {formatCurrencyUah(receipt.breakdown.diggingUnitCost)}
              </dd>
            </div>

            {receipt.breakdown.extraItems.map((item) => (
              <div
                key={item.key}
                className="flex items-center justify-between gap-4 py-2.5"
              >
                <dt
                  className={
                    item.tone === 'amber' ? 'text-amber-800' : 'text-slate-600'
                  }
                >
                  {item.label}
                </dt>
                <dd
                  className={`font-mono tabular-nums font-medium whitespace-nowrap shrink-0 ${
                    item.tone === 'amber' ? 'text-amber-800' : 'text-slate-900'
                  }`}
                >
                  +{formatCurrencyUah(item.amount)}
                </dd>
              </div>
            ))}

            {receipt.quantity > 1 ? (
              <>
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-slate-600">Вартість за 1 місце</dt>
                  <dd className="font-mono tabular-nums font-medium text-slate-700 whitespace-nowrap shrink-0">
                    {formatCurrencyUah(receipt.breakdown.unitSubtotal)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-slate-600">
                    Проміжний підсумок (×{receipt.quantity})
                  </dt>
                  <dd className="font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap shrink-0">
                    {formatCurrencyUah(receipt.breakdown.grossSubtotal)}
                  </dd>
                </div>
              </>
            ) : null}

            {receipt.breakdown.wholesaleDiscountAmount > 0 ? (
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-emerald-700">Знижка за «опт» (−15%)</dt>
                <dd className="font-mono tabular-nums font-semibold text-emerald-700 whitespace-nowrap shrink-0">
                  −{formatCurrencyUah(receipt.breakdown.wholesaleDiscountAmount)}
                </dd>
              </div>
            ) : null}

            {receipt.breakdown.ageDiscountAmount > 0 ? (
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-emerald-700">
                  Знижка за поважний вік (−10%
                  {receipt.quantity > 1 &&
                  receipt.breakdown.eligibleAgeClientsCount < receipt.quantity
                    ? ` для ${receipt.breakdown.eligibleAgeClientsCount} з ${receipt.quantity}`
                    : ''}
                  )
                </dt>
                <dd className="font-mono tabular-nums font-semibold text-emerald-700 whitespace-nowrap shrink-0">
                  −{formatCurrencyUah(receipt.breakdown.ageDiscountAmount)}
                </dd>
              </div>
            ) : null}
          </dl>

          <div className="flex items-baseline justify-between gap-4 border-t-2 border-slate-900 pt-4">
            <div className="min-w-0">
              <span className="block text-sm font-semibold text-slate-900">
                До сплати
              </span>
              <span className="block text-xs text-slate-500">
                {receipt.discountReason}
              </span>
            </div>
            <span className="font-mono text-2xl font-semibold tabular-nums text-slate-900 whitespace-nowrap shrink-0">
              {formatCurrencyUah(receipt.totalCost)}
            </span>
          </div>
        </div>
      )}
    </aside>
  );
}
