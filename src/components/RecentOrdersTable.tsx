import { useMemo, useState } from 'react';
import {
  COFFIN_MATERIALS,
  type CoffinMaterial,
  type FuneralOrderRecord,
} from '../shared/funeralTypes.ts';
import {
  formatCurrencyUah,
  formatOptionsList,
  formatOrderTimestamp,
  formatReceiptNumber,
  getCoffinShortLabel,
} from '../utils/formatters.ts';

interface RecentOrdersTableProps {
  orders: FuneralOrderRecord[];
  totalOrdersCount: number;
  averageCheck: number;
  selectedOrderId: number | null;
  isLoading: boolean;
  loadError: string | null;
  onSelectOrder: (order: FuneralOrderRecord) => void;
  onRetry: () => void;
}

type MaterialFilter = 'all' | CoffinMaterial;

const FILTER_LABELS: Record<MaterialFilter, string> = {
  all: 'Усі',
  pine: 'Сосна',
  oak: 'Дуб',
  cardboard: 'Коробка',
  carpet: 'Килим',
  black_bag: 'Пакет',
  glass: 'Саркофаг',
};

export function RecentOrdersTable({
  orders,
  totalOrdersCount,
  averageCheck,
  selectedOrderId,
  isLoading,
  loadError,
  onSelectOrder,
  onRetry,
}: RecentOrdersTableProps) {
  const [materialFilter, setMaterialFilter] = useState<MaterialFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredOrders = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (materialFilter !== 'all' && order.coffinMaterial !== materialFilter) {
        return false;
      }
      if (query.length > 0) {
        const matchesName = order.clientName.toLowerCase().includes(query);
        const matchesId = formatReceiptNumber(order.id)
          .toLowerCase()
          .includes(query);
        return matchesName || matchesId;
      }
      return true;
    });
  }, [orders, materialFilter, searchQuery]);

  const filterKeys: MaterialFilter[] = ['all', ...COFFIN_MATERIALS];

  return (
    <section
      id="recent-orders"
      aria-labelledby="recent-orders-heading"
      className="rounded-xl border border-slate-200 bg-white"
    >
      <div className="flex flex-col gap-4 border-b border-slate-200 p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2
            id="recent-orders-heading"
            className="font-display text-2xl font-bold text-slate-900"
          >
            Останні 10 оформлених «клієнтів»
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            У базі замовлень:{' '}
            <span className="font-mono tabular-nums font-semibold text-slate-900">
              {totalOrdersCount}
            </span>
            <span aria-hidden="true" className="mx-1.5">
              ·
            </span>
            Середній чек:{' '}
            <span className="font-mono tabular-nums font-semibold text-slate-900">
              {formatCurrencyUah(averageCheck)}
            </span>
            <span aria-hidden="true" className="mx-1.5">
              ·
            </span>
            Оберіть «Чек» праворуч, щоб відкрити кошторис
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div
            role="group"
            aria-label="Фільтр за матеріалом труни"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
          >
            {filterKeys.map((key) => {
              const active = materialFilter === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setMaterialFilter(key)}
                  className={`min-h-8 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {FILTER_LABELS[key]}
                </button>
              );
            })}
          </div>

          <label htmlFor="orders-search" className="sr-only">
            Пошук за імʼям клієнта або номером чеку
          </label>
          <input
            id="orders-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Пошук клієнта або №..."
            className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 sm:w-44"
          />
        </div>
      </div>

      {loadError ? (
        <div className="p-8 text-center">
          <p className="text-sm font-medium text-red-700">{loadError}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 inline-flex min-h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-50 cursor-pointer"
          >
            Спробувати ще раз
          </button>
        </div>
      ) : isLoading ? (
        <div className="divide-y divide-slate-200 p-6" aria-busy="true">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between py-3 animate-pulse"
            >
              <div className="h-4 w-1/3 rounded bg-slate-200" />
              <div className="h-4 w-1/4 rounded bg-slate-100" />
              <div className="h-4 w-20 rounded bg-slate-200" />
            </div>
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="p-10 text-center">
          <p className="text-sm font-medium text-slate-700">
            {orders.length === 0
              ? 'Журнал замовлень порожній.'
              : 'За цим фільтром клієнтів не знайдено.'}
          </p>
          {orders.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                setMaterialFilter('all');
                setSearchQuery('');
              }}
              className="mt-3 inline-flex min-h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-50 cursor-pointer"
            >
              Скинути фільтр
            </button>
          ) : null}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th scope="col" className="py-3 pl-6 pr-2.5 whitespace-nowrap">
                  Чек
                </th>
                <th scope="col" className="px-2.5 py-3">
                  Клієнт
                </th>
                <th
                  scope="col"
                  className="px-2.5 py-3 text-right whitespace-nowrap"
                >
                  Вік
                </th>
                <th scope="col" className="px-2.5 py-3 whitespace-nowrap">
                  Труна
                </th>
                <th scope="col" className="px-2.5 py-3">
                  Опції
                </th>
                <th
                  scope="col"
                  className="px-2.5 py-3 text-right whitespace-nowrap"
                >
                  Знижка
                </th>
                <th
                  scope="col"
                  className="px-2.5 py-3 text-right whitespace-nowrap"
                >
                  Разом
                </th>
                <th
                  scope="col"
                  className="px-2.5 py-3 text-right whitespace-nowrap"
                >
                  Оформлено
                </th>
                <th
                  scope="col"
                  className="py-3 pl-2.5 pr-6 text-right whitespace-nowrap"
                >
                  Дія
                </th>
              </tr>
            </thead>
            <tbody
              data-testid="orders-table-body"
              className="divide-y divide-slate-200"
            >
              {filteredOrders.map((order) => {
                const isSelected = order.id === selectedOrderId;
                const agesSummary =
                  order.clients.length > 1
                    ? order.clients.map((c) => c.age).join(', ')
                    : String(order.clientAge);

                return (
                  <tr
                    key={order.id}
                    className={`transition-colors ${
                      isSelected ? 'bg-slate-100/90' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-3 pl-6 pr-2.5 font-mono text-xs font-semibold tabular-nums text-slate-700 whitespace-nowrap">
                      {formatReceiptNumber(order.id)}
                    </td>
                    <td className="px-2.5 py-3 font-medium text-slate-900 whitespace-nowrap">
                      <span
                        title={order.clientName}
                        className="inline-block max-w-[170px] truncate align-bottom"
                      >
                        {order.clientName}
                      </span>
                      {order.quantity > 1 ? (
                        <span className="ml-1.5 font-mono text-xs tabular-nums text-slate-500">
                          (×{order.quantity})
                        </span>
                      ) : null}
                    </td>
                    <td className="px-2.5 py-3 text-right font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                      {agesSummary}
                    </td>
                    <td className="px-2.5 py-3 text-slate-700 whitespace-nowrap">
                      {getCoffinShortLabel(order.coffinMaterial)}
                    </td>
                    <td className="px-2.5 py-3 text-xs text-slate-600">
                      <span className="inline-block max-w-[200px] truncate align-bottom">
                        {formatOptionsList(
                          order.hasOrchestra,
                          order.winterDigging,
                          order.selectedExtras,
                        )}
                      </span>
                    </td>
                    <td className="px-2.5 py-3 text-right font-mono tabular-nums text-xs text-emerald-700 whitespace-nowrap">
                      {order.discountAmount > 0
                        ? `−${formatCurrencyUah(order.discountAmount)}`
                        : '—'}
                    </td>
                    <td className="px-2.5 py-3 text-right font-mono font-semibold tabular-nums text-slate-900 whitespace-nowrap">
                      {formatCurrencyUah(order.totalCost)}
                    </td>
                    <td className="px-2.5 py-3 text-right font-mono text-xs tabular-nums text-slate-500 whitespace-nowrap">
                      {formatOrderTimestamp(order.createdAt)}
                    </td>
                    <td className="py-3 pl-2.5 pr-6 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectOrder(order)}
                        aria-label={`Переглянути чек ${formatReceiptNumber(order.id)} для ${order.clientName}`}
                        className={`min-h-8 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-slate-900 text-white'
                            : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                        }`}
                      >
                        {isSelected ? 'Відкрито' : 'Чек'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
