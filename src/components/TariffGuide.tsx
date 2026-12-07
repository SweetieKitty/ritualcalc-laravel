import {
  COFFIN_CATALOG,
  COFFIN_MATERIALS,
  EXTRA_OPTIONS_CATALOG,
  PRICING_RULES,
} from '../shared/funeralTypes.ts';
import { formatCurrencyUah } from '../utils/formatters.ts';

export function TariffGuide() {
  return (
    <section
      id="tariffs"
      aria-labelledby="tariffs-heading"
      className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
    >
      <div className="mb-6 border-b border-slate-200 pb-4">
        <h2
          id="tariffs-heading"
          className="font-display text-2xl font-bold text-slate-900"
        >
          Прайс-лист та правила знижок
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Усі розрахунки виконуються на сервері перед збереженням у базу даних.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            01. Матеріал труни
          </h3>
          <dl className="mt-3 divide-y divide-slate-200 text-sm">
            {COFFIN_MATERIALS.map((key) => {
              const item = COFFIN_CATALOG[key];
              return (
                <div
                  key={key}
                  className="flex items-center justify-between gap-3 py-2"
                >
                  <dt className="text-slate-600">{item.label}</dt>
                  <dd className="font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap shrink-0">
                    {formatCurrencyUah(item.price)}
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            02. Супровід та спецпослуги
          </h3>
          <dl className="mt-3 divide-y divide-slate-200 text-sm">
            <div className="flex items-center justify-between gap-3 py-2">
              <dt className="text-slate-600">Базове копання</dt>
              <dd className="font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap shrink-0">
                {formatCurrencyUah(PRICING_RULES.BASE_DIGGING_COST)}
              </dd>
            </div>
            {EXTRA_OPTIONS_CATALOG.map((opt) => (
              <div
                key={opt.key}
                className="flex items-center justify-between gap-3 py-2"
              >
                <dt
                  className={
                    opt.tone === 'amber' ? 'text-amber-800' : 'text-slate-600'
                  }
                >
                  {opt.label}
                </dt>
                <dd
                  className={`font-mono tabular-nums font-medium whitespace-nowrap shrink-0 ${
                    opt.tone === 'amber' ? 'text-amber-800' : 'text-slate-900'
                  }`}
                >
                  +{formatCurrencyUah(opt.price)}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            03. Автоматичні пільги
          </h3>
          <dl className="mt-3 divide-y divide-slate-200 text-sm">
            <div className="flex items-center justify-between gap-3 py-2">
              <dt className="text-slate-600">За «опт» (від 2 місць)</dt>
              <dd className="font-mono tabular-nums font-semibold text-emerald-700 whitespace-nowrap shrink-0">
                −15%
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-2">
              <dt className="text-slate-600">За поважний вік (70+ років)</dt>
              <dd className="font-mono tabular-nums font-semibold text-emerald-700 whitespace-nowrap shrink-0">
                −10%
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-2">
              <dt className="text-slate-600">Допустимий вік клієнта</dt>
              <dd className="font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap shrink-0">
                18–100 р.
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
