import {
  COFFIN_CATALOG,
  EXTRA_OPTIONS_CATALOG,
  type CoffinMaterial,
  type ExtraOptionKey,
} from '../shared/funeralTypes.ts';

export function formatCurrencyUah(amount: number): string {
  return `${Math.round(amount).toLocaleString('uk-UA')} ₴`;
}

export function formatReceiptNumber(id: number): string {
  return `№${String(id).padStart(4, '0')}`;
}

export function formatOrderTimestamp(isoOrSqliteDate: string): string {
  const normalized = isoOrSqliteDate.includes('T')
    ? isoOrSqliteDate
    : `${isoOrSqliteDate.replace(' ', 'T')}Z`;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) {
    return isoOrSqliteDate;
  }
  return new Intl.DateTimeFormat('uk-UA', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function getCoffinShortLabel(material: CoffinMaterial): string {
  const shortMap: Record<CoffinMaterial, string> = {
    pine: 'Сосна',
    oak: 'Дуб',
    cardboard: 'Коробка (холодильник)',
    carpet: 'Перський килим',
    black_bag: 'Чорний пакет',
    glass: 'Саркофаг RGB',
  };
  return shortMap[material] ?? COFFIN_CATALOG[material].label;
}

const SHORT_OPTION_LABELS: Record<ExtraOptionKey, string> = {
  orchestra: 'Оркестр',
  winterDigging: 'Мерзла земля',
  mourners: 'Плакальниці',
  soberDiggers: 'Твереза бригада',
  vipPlot: 'Перша лінія',
  catering: 'Поминки',
};

export function formatOptionsList(
  hasOrchestra: boolean,
  winterDigging: boolean,
  selectedExtras: ExtraOptionKey[] = [],
): string {
  const active = new Set<ExtraOptionKey>(selectedExtras);
  if (hasOrchestra) active.add('orchestra');
  if (winterDigging) active.add('winterDigging');

  const items = EXTRA_OPTIONS_CATALOG.filter((m) => active.has(m.key)).map(
    (m) => SHORT_OPTION_LABELS[m.key],
  );
  return items.length > 0 ? items.join(' · ') : 'Стандарт';
}
