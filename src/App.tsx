import {
  type FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  CalculatorForm,
  type CalculatorFormValues,
  type ClientDraft,
} from './components/CalculatorForm.tsx';
import { Header } from './components/Header.tsx';
import { ReceiptPanel } from './components/ReceiptPanel.tsx';
import { RecentOrdersTable } from './components/RecentOrdersTable.tsx';
import { TariffGuide } from './components/TariffGuide.tsx';
import { calculateEstimate } from './shared/funeralPricing.ts';
import {
  PRICING_RULES,
  type CoffinMaterial,
  type ExtraOptionKey,
  type FuneralApiResponse,
  type FuneralOrderRecord,
  type FuneralOrderWithBreakdown,
  type ValidationErrors,
} from './shared/funeralTypes.ts';

function createInitialFormValues(): CalculatorFormValues {
  return {
    clients: [{ name: '', age: '68' }],
    coffinMaterial: 'pine',
    selectedExtras: [],
    quantity: 1,
  };
}

export default function App() {
  const [formValues, setFormValues] = useState<CalculatorFormValues>(
    createInitialFormValues,
  );
  const [formErrors, setFormErrors] = useState<ValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [orders, setOrders] = useState<FuneralOrderRecord[]>([]);
  const [stats, setStats] = useState({ totalOrdersCount: 0, averageCheck: 0 });
  const [activeReceipt, setActiveReceipt] =
    useState<FuneralOrderWithBreakdown | null>(null);
  const [isNewlyCreatedReceipt, setIsNewlyCreatedReceipt] = useState(false);

  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const ageInputRef = useRef<HTMLInputElement | null>(null);

  const fetchOrders = useCallback(async () => {
    setIsLoadingOrders(true);
    setLoadError(null);
    try {
      const response = await fetch('/api/funeral');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = (await response.json()) as FuneralApiResponse;
      setOrders(data.orders);
      setStats(data.stats);
      setActiveReceipt((current) => current ?? data.receipt ?? null);
    } catch {
      setLoadError('Не вдалося завантажити журнал замовлень із сервера.');
    } finally {
      setIsLoadingOrders(false);
    }
  }, []);

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  const livePreviewTotal = useMemo(() => {
    const parsedQty = Number(formValues.quantity);
    if (
      !Number.isInteger(parsedQty) ||
      parsedQty < PRICING_RULES.MIN_QUANTITY ||
      parsedQty > PRICING_RULES.MAX_QUANTITY
    ) {
      return null;
    }

    const parsedClients: Array<{ name: string; age: number }> = [];
    for (let idx = 0; idx < formValues.clients.length; idx += 1) {
      const entry = formValues.clients[idx];
      const parsedAge = Number(entry.age);
      if (
        entry.age.trim() === '' ||
        !Number.isInteger(parsedAge) ||
        parsedAge < PRICING_RULES.MIN_AGE ||
        parsedAge > PRICING_RULES.MAX_AGE
      ) {
        return null;
      }
      parsedClients.push({
        name: entry.name.trim() || `Клієнт №${idx + 1}`,
        age: parsedAge,
      });
    }

    return calculateEstimate({
      clients: parsedClients,
      coffinMaterial: formValues.coffinMaterial,
      hasOrchestra: formValues.selectedExtras.includes('orchestra'),
      winterDigging: formValues.selectedExtras.includes('winterDigging'),
      selectedExtras: formValues.selectedExtras,
      quantity: parsedQty,
    }).totalCost;
  }, [formValues]);

  const handleQuantityChange = (nextRawQuantity: number) => {
    const clampedQty = Math.max(
      PRICING_RULES.MIN_QUANTITY,
      Math.min(PRICING_RULES.MAX_QUANTITY, nextRawQuantity),
    );

    setFormValues((prev) => {
      const nextClients = [...prev.clients];
      while (nextClients.length < clampedQty) {
        nextClients.push({ name: '', age: '' });
      }
      if (nextClients.length > clampedQty) {
        nextClients.length = clampedQty;
      }
      return {
        ...prev,
        quantity: clampedQty,
        clients: nextClients,
      };
    });

    setFormErrors((prev) => {
      const next = { ...prev };
      delete next.quantity;
      delete next.general;
      if (next.clients) {
        const filtered: typeof next.clients = {};
        for (const [key, val] of Object.entries(next.clients)) {
          if (Number(key) < clampedQty) {
            filtered[Number(key)] = val;
          }
        }
        next.clients = filtered;
      }
      return next;
    });
  };

  const handleClientChange = (index: number, patch: Partial<ClientDraft>) => {
    setFormValues((prev) => ({
      ...prev,
      clients: prev.clients.map((item, idx) =>
        idx === index ? { ...item, ...patch } : item,
      ),
    }));

    setFormErrors((prev) => {
      if (!prev.clients?.[index] && !prev.age && !prev.clientName && !prev.general) {
        return prev;
      }
      const next = { ...prev };
      delete next.general;
      if (index === 0) {
        if ('age' in patch) delete next.age;
        if ('name' in patch) delete next.clientName;
      }
      if (next.clients?.[index]) {
        const updatedSlot = { ...next.clients[index] };
        if ('age' in patch) delete updatedSlot.age;
        if ('name' in patch) delete updatedSlot.name;
        const nextClients = { ...next.clients };
        if (updatedSlot.age || updatedSlot.name) {
          nextClients[index] = updatedSlot;
        } else {
          delete nextClients[index];
        }
        next.clients = nextClients;
      }
      return next;
    });
  };

  const handleMaterialChange = (coffinMaterial: CoffinMaterial) => {
    setFormValues((prev) => ({ ...prev, coffinMaterial }));
    setFormErrors((prev) => {
      if (!prev.coffinMaterial && !prev.general) return prev;
      const next = { ...prev };
      delete next.coffinMaterial;
      delete next.general;
      return next;
    });
  };

  const handleToggleExtra = (key: ExtraOptionKey, checked: boolean) => {
    setFormValues((prev) => {
      const set = new Set(prev.selectedExtras);
      if (checked) {
        set.add(key);
      } else {
        set.delete(key);
      }
      return {
        ...prev,
        selectedExtras: Array.from(set),
      };
    });
  };

  const handleNewCalculation = () => {
    setFormValues(createInitialFormValues());
    setFormErrors({});
    setIsNewlyCreatedReceipt(false);
    document
      .getElementById('calculator')
      ?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => {
      ageInputRef.current?.focus();
    }, 150);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormErrors({});

    try {
      const response = await fetch('/api/funeral', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clients: formValues.clients.map((person) => ({
            name: person.name,
            age: person.age.trim() === '' ? null : Number(person.age),
          })),
          coffinMaterial: formValues.coffinMaterial,
          hasOrchestra: formValues.selectedExtras.includes('orchestra'),
          winterDigging: formValues.selectedExtras.includes('winterDigging'),
          selectedExtras: formValues.selectedExtras,
          quantity: formValues.quantity,
        }),
      });

      const payload = (await response.json()) as FuneralApiResponse & {
        message?: string;
        errors?: ValidationErrors;
      };

      if (!response.ok) {
        if (response.status === 422 && payload.errors) {
          setFormErrors(payload.errors);
        } else {
          setFormErrors({
            general:
              payload.message ?? 'Помилка сервера при розрахунку кошторису.',
          });
        }
        return;
      }

      if (payload.receipt) {
        setActiveReceipt(payload.receipt);
        setIsNewlyCreatedReceipt(true);
      }
      setOrders(payload.orders);
      setStats(payload.stats);
    } catch {
      setFormErrors({
        general: 'Відсутній звʼязок із сервером. Спробуйте ще раз.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSelectOrder = (order: FuneralOrderRecord) => {
    const breakdown = calculateEstimate({
      clients: order.clients,
      coffinMaterial: order.coffinMaterial,
      hasOrchestra: order.hasOrchestra,
      winterDigging: order.winterDigging,
      selectedExtras: order.selectedExtras,
      quantity: order.quantity,
    });
    setActiveReceipt({
      ...order,
      breakdown,
    });
    setIsNewlyCreatedReceipt(false);
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-slate-900">
      <Header onNewCalculation={handleNewCalculation} />

      <main className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <section id="calculator" className="space-y-6">
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl text-balance">
              Калькулятор вартості похорону
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              Оберіть матеріал труни, чорні спецпослуги, кількість місць та вік
              кожного клієнта, щоб отримати точний чек і зберегти замовлення в
              базу.
            </p>
          </div>

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <CalculatorForm
                values={formValues}
                errors={formErrors}
                isSubmitting={isSubmitting}
                livePreviewTotal={livePreviewTotal}
                ageInputRef={ageInputRef}
                onQuantityChange={handleQuantityChange}
                onClientChange={handleClientChange}
                onMaterialChange={handleMaterialChange}
                onToggleExtra={handleToggleExtra}
                onSubmit={handleSubmit}
              />
            </div>

            <div className="lg:col-span-5">
              <ReceiptPanel
                receipt={activeReceipt}
                isLoading={isLoadingOrders && !activeReceipt}
                isNewlyCreated={isNewlyCreatedReceipt}
              />
            </div>
          </div>
        </section>

        <RecentOrdersTable
          orders={orders}
          totalOrdersCount={stats.totalOrdersCount}
          averageCheck={stats.averageCheck}
          selectedOrderId={activeReceipt?.id ?? null}
          isLoading={isLoadingOrders}
          loadError={loadError}
          onSelectOrder={handleSelectOrder}
          onRetry={() => void fetchOrders()}
        />

        <TariffGuide />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            Ритуальне бюро «RitualCalc» · «З такими запитами дешевше просто
            розвіяти над Дніпром»
          </p>
          <p className="font-mono tabular-nums">
            Усі ціни вказані у гривнях (₴)
          </p>
        </div>
      </footer>
    </div>
  );
}
