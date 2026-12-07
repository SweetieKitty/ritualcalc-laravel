import {
  COFFIN_CATALOG,
  EXTRA_OPTIONS_CATALOG,
  PRICING_RULES,
  type CalculateFuneralInput,
  type ExtraOptionKey,
  type FuneralEstimateBreakdown,
  type FuneralEstimateLineItem,
} from './funeralTypes.ts';

const LEGACY_EXTRA_KEY_MAP: Record<string, ExtraOptionKey> = {
  graveWifi: 'soberDiggers',
  plasticWreaths: 'soberDiggers',
  clearHistory: 'vipPlot',
  catWill: 'catering',
};

export function normalizeSelectedExtras(
  input: Pick<
    CalculateFuneralInput,
    'hasOrchestra' | 'winterDigging' | 'selectedExtras'
  >,
): ExtraOptionKey[] {
  const set = new Set<ExtraOptionKey>();
  for (const rawKey of input.selectedExtras ?? []) {
    const mapped = LEGACY_EXTRA_KEY_MAP[rawKey as string] ?? rawKey;
    if (EXTRA_OPTIONS_CATALOG.some((item) => item.key === mapped)) {
      set.add(mapped as ExtraOptionKey);
    }
  }
  if (input.hasOrchestra) {
    set.add('orchestra');
  }
  if (input.winterDigging) {
    set.add('winterDigging');
  }
  return EXTRA_OPTIONS_CATALOG.map((item) => item.key).filter((key) =>
    set.has(key),
  );
}

export function buildReceiptNote(
  input: CalculateFuneralInput,
  totalCost: number,
): string {
  const extras = normalizeSelectedExtras(input);

  if (
    totalCost >= 12000 ||
    input.coffinMaterial === 'oak' ||
    input.coffinMaterial === 'glass' ||
    (extras.includes('orchestra') && extras.includes('winterDigging'))
  ) {
    return 'З такими запитами дешевше просто розвіяти над Дніпром';
  }

  if (extras.includes('vipPlot')) {
    return 'Перша лінія біля входу — навіть на тому світі кращий вид на вихід';
  }

  if (extras.includes('catering')) {
    return 'За таке олівʼє родичі пробачать усе, навіть відсутність спадку';
  }

  if (input.coffinMaterial === 'black_bag') {
    return 'Тариф «Лоукост без багажу»: компактно, герметично, дешевше хіба над Дніпром';
  }

  if (input.coffinMaterial === 'carpet') {
    return 'Килим зі стіни нарешті знадобився — навіть міль розчулилась';
  }

  if (input.coffinMaterial === 'cardboard' && !extras.includes('orchestra')) {
    return 'Економ-клас «З-під холодильника»: дешевше хіба що розвіяти над Дніпром';
  }

  if (extras.includes('mourners')) {
    return 'Плакальниці відпрацюють кожну гривню — сусіди подумають, що ховають олігарха';
  }

  if (extras.includes('soberDiggers')) {
    return 'Твереза бригада впоралась за 40 хвилин — рекордна точність по лінійці';
  }

  if (extras.includes('winterDigging')) {
    return 'Мерзла земля взяла своє — але ж можна було просто розвіяти над Дніпром';
  }

  return 'Оформлено за стандартом: якщо передумаєте, завжди можна розвіяти над Дніпром';
}

export function calculateEstimate(
  input: CalculateFuneralInput,
): FuneralEstimateBreakdown {
  const coffinMeta = COFFIN_CATALOG[input.coffinMaterial];
  const coffinUnitCost = coffinMeta.price;
  const diggingUnitCost = PRICING_RULES.BASE_DIGGING_COST;

  const activeExtras = normalizeSelectedExtras(input);
  const extraItems: FuneralEstimateLineItem[] = [];
  let orchestraUnitCost = 0;
  let winterUnitSurcharge = 0;
  let extrasSum = 0;

  for (const meta of EXTRA_OPTIONS_CATALOG) {
    if (!activeExtras.includes(meta.key)) {
      continue;
    }
    extrasSum += meta.price;
    if (meta.key === 'orchestra') {
      orchestraUnitCost = meta.price;
    } else if (meta.key === 'winterDigging') {
      winterUnitSurcharge = meta.price;
    }
    extraItems.push({
      key: meta.key,
      label: meta.label,
      amount: meta.price,
      tone: meta.tone ?? 'default',
    });
  }

  const unitSubtotal = coffinUnitCost + diggingUnitCost + extrasSum;
  const qty = Math.max(1, input.quantity);
  const grossSubtotal = unitSubtotal * qty;

  const hasWholesaleDiscount = qty >= PRICING_RULES.WHOLESALE_MIN_QUANTITY;
  const wholesaleDiscountAmount = hasWholesaleDiscount
    ? Math.round(grossSubtotal * PRICING_RULES.WHOLESALE_DISCOUNT_RATE)
    : 0;

  const afterWholesale = grossSubtotal - wholesaleDiscountAmount;

  const clientsList =
    input.clients && input.clients.length > 0
      ? input.clients
      : [{ name: 'Анонімний клієнт', age: 60 }];

  const eligibleAgeClientsCount = clientsList.filter(
    (person) => person.age >= PRICING_RULES.AGE_DISCOUNT_THRESHOLD,
  ).length;

  const ageDiscountAmount =
    eligibleAgeClientsCount > 0
      ? Math.round(
          afterWholesale *
            (eligibleAgeClientsCount / clientsList.length) *
            PRICING_RULES.AGE_DISCOUNT_RATE,
        )
      : 0;

  const totalDiscountAmount = wholesaleDiscountAmount + ageDiscountAmount;
  const totalCost = Math.max(0, grossSubtotal - totalDiscountAmount);

  const discountParts: string[] = [];
  if (hasWholesaleDiscount) {
    discountParts.push('за «опт» (−15%)');
  }
  if (eligibleAgeClientsCount > 0) {
    if (clientsList.length > 1 && eligibleAgeClientsCount < clientsList.length) {
      discountParts.push(
        `за вік 70+ (${eligibleAgeClientsCount} з ${clientsList.length}, −10%)`,
      );
    } else {
      discountParts.push('за поважний вік 70+ (−10%)');
    }
  }

  const discountReason =
    discountParts.length > 0
      ? `Знижка ${discountParts.join(' + ')}`
      : 'Без пільг';

  const receiptNote = buildReceiptNote(input, totalCost);

  return {
    coffinUnitCost,
    diggingUnitCost,
    orchestraUnitCost,
    winterUnitSurcharge,
    extraItems,
    unitSubtotal,
    quantity: qty,
    grossSubtotal,
    wholesaleDiscountAmount,
    ageDiscountAmount,
    eligibleAgeClientsCount,
    totalDiscountAmount,
    discountReason,
    totalCost,
    receiptNote,
  };
}
