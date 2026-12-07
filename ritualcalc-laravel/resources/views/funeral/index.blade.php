<!doctype html>
<html lang="uk">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>RitualCalc — Калькулятор вартості похорону</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Playfair+Display:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
      rel="stylesheet"
    />
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
      tailwind.config = {
        theme: {
          extend: {
            fontFamily: {
              display: ['Playfair Display', 'Georgia', 'serif'],
              sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
              mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
            },
          },
        },
      };
    </script>
  </head>
  <body class="min-h-screen bg-[#F4F5F7] font-sans text-slate-900 antialiased selection:bg-slate-900 selection:text-white">
    @php
        $initialQuantity = max(1, min(10, (int) old('quantity', 1)));
        $oldClients = old('clients');
        if (!is_array($oldClients) || count($oldClients) === 0) {
            $oldClients = [['name' => '', 'age' => '68']];
        }
        while (count($oldClients) < $initialQuantity) {
            $oldClients[] = ['name' => '', 'age' => ''];
        }
        $oldClients = array_slice(array_values($oldClients), 0, $initialQuantity);
        $selectedMaterial = old('coffin_material', 'pine');
        $selectedExtras = old('extras', []);
        if (!is_array($selectedExtras)) {
            $selectedExtras = [];
        }
        $formatUah = static fn (int $amount): string => number_format($amount, 0, ',', ' ').' ₴';
    @endphp

    <header class="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div class="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        <a
          href="{{ route('funeral.index') }}"
          class="font-display text-2xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          RitualCalc
        </a>

        <nav
          aria-label="Основна навігація"
          class="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <a href="#calculator" class="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
            Калькулятор
          </a>
          <a href="#recent-orders" class="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
            Останні 10 клієнтів
          </a>
          <a href="#tariffs" class="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
            Прайс-лист
          </a>
        </nav>

        <div class="flex items-center shrink-0">
          <button
            type="button"
            id="reset-calc-btn"
            class="inline-flex min-h-10 items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            Новий розрахунок
          </button>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <section id="calculator" class="space-y-6">
        <div class="max-w-2xl">
          <h1 class="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Калькулятор вартості похорону
          </h1>
          <p class="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
            Оберіть матеріал труни, спецпослуги, кількість місць та вік кожного клієнта, щоб отримати точний чек і зберегти замовлення в базу.
          </p>
        </div>

        <div class="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <section
            aria-labelledby="calculator-heading"
            class="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
          >
            <div class="mb-6 border-b border-slate-200 pb-4">
              <h2 id="calculator-heading" class="font-display text-2xl font-bold text-slate-900">
                Параметри замовлення
              </h2>
              <p class="mt-1 text-sm text-slate-600">
                Вкажіть кількість місць, дані кожного клієнта та оберіть комплектацію.
              </p>
            </div>

            <form method="POST" action="{{ route('funeral.store') }}" novalidate class="space-y-6">
              @csrf

              @if ($errors->any())
                <div role="alert" class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                  Перевірте коректність заповнення полів форми.
                </div>
              @endif

              <div class="flex flex-col gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <label for="order-quantity" class="block text-sm font-semibold text-slate-900">
                    Кількість місць
                  </label>
                  <p class="mt-0.5 text-xs text-slate-600">
                    Від 2 місць діє знижка −15% за «опт» · Окреме поле імені та віку для кожного
                  </p>
                </div>

                <div class="flex flex-col items-start sm:items-end">
                  <div class="flex min-h-11 w-36 items-stretch overflow-hidden rounded-lg border border-slate-300 bg-white">
                    <button
                      type="button"
                      id="qty-minus"
                      aria-label="Зменшити кількість місць"
                      class="flex w-10 items-center justify-center border-r border-slate-200 text-base font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                    >
                      −
                    </button>
                    <input
                      id="order-quantity"
                      name="quantity"
                      type="number"
                      min="1"
                      max="10"
                      value="{{ $initialQuantity }}"
                      class="w-full bg-transparent text-center font-mono text-sm font-semibold tabular-nums text-slate-900 focus:outline-none"
                    />
                    <button
                      type="button"
                      id="qty-plus"
                      aria-label="Збільшити кількість місць"
                      class="flex w-10 items-center justify-center border-l border-slate-200 text-base font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                  @error('quantity')
                    <p role="alert" class="mt-1.5 text-xs font-medium text-red-700">{{ $message }}</p>
                  @enderror
                </div>
              </div>

              <fieldset class="space-y-3">
                <legend id="clients-legend" class="text-sm font-semibold text-slate-900">
                  Дані клієнтів ({{ $initialQuantity }} {{ $initialQuantity === 1 ? 'місце' : ($initialQuantity < 5 ? 'місця' : 'місць') }})
                </legend>

                <div id="client-holders-list" class="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
                  @foreach ($oldClients as $idx => $clientItem)
                    <div class="client-holder grid grid-cols-1 gap-4 p-4 sm:grid-cols-12" data-index="{{ $idx }}">
                      <div class="sm:col-span-8">
                        <label for="client-name-{{ $idx }}" class="client-name-label block text-xs font-semibold text-slate-700">
                          {{ count($oldClients) > 1 ? 'Клієнт №'.($idx + 1).' — Імʼя або позивний' : 'Клієнт або позивний' }}
                        </label>
                        <input
                          id="client-name-{{ $idx }}"
                          name="clients[{{ $idx }}][name]"
                          type="text"
                          maxlength="80"
                          value="{{ $clientItem['name'] ?? '' }}"
                          placeholder="{{ $idx === 0 ? 'Напр., Пан Микола (необовʼязково)' : 'Клієнт №'.($idx + 1).' (необовʼязково)' }}"
                          class="client-name-input mt-1.5 block w-full min-h-11 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                        />
                        @error('clients.'.$idx.'.name')
                          <p role="alert" class="mt-1.5 text-xs font-medium text-red-700">{{ $message }}</p>
                        @enderror
                      </div>

                      <div class="sm:col-span-4">
                        <label for="client-age-{{ $idx }}" class="client-age-label block text-xs font-semibold text-slate-700">
                          {{ count($oldClients) > 1 ? 'Вік №'.($idx + 1) : 'Вік клієнта' }}
                        </label>
                        <input
                          id="client-age-{{ $idx }}"
                          name="clients[{{ $idx }}][age]"
                          type="number"
                          inputmode="numeric"
                          min="18"
                          max="100"
                          value="{{ $clientItem['age'] ?? '' }}"
                          placeholder="18–100"
                          class="client-age-input mt-1.5 block w-full min-h-11 rounded-lg border bg-white px-3.5 py-2 font-mono text-sm tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 {{ $errors->has('clients.'.$idx.'.age') ? 'border-red-500 focus:border-red-600 focus:ring-red-600' : 'border-slate-300 focus:border-slate-900 focus:ring-slate-900' }}"
                        />
                        @error('clients.'.$idx.'.age')
                          <p role="alert" class="mt-1.5 text-xs font-medium text-red-700">{{ $message }}</p>
                        @else
                          <p class="mt-1 text-xs text-slate-500">18–100 р. · 70+ дає −10%</p>
                        @enderror
                      </div>
                    </div>
                  @endforeach
                </div>
              </fieldset>

              <fieldset class="space-y-3">
                <legend class="text-sm font-semibold text-slate-900">
                  Матеріал труни та пакування
                </legend>
                <div class="divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200">
                  @foreach ($coffinCatalog as $materialKey => $option)
                    @php $isSelected = $selectedMaterial === $materialKey; @endphp
                    <label
                      for="coffin-{{ $materialKey }}"
                      class="material-option flex min-h-14 cursor-pointer items-center justify-between gap-4 px-4 py-3 transition-colors {{ $isSelected ? 'bg-slate-900 text-white' : 'bg-white text-slate-900 hover:bg-slate-50' }}"
                      data-price="{{ $option['price'] }}"
                    >
                      <span class="flex items-start gap-3">
                        <input
                          id="coffin-{{ $materialKey }}"
                          type="radio"
                          name="coffin_material"
                          value="{{ $materialKey }}"
                          data-price="{{ $option['price'] }}"
                          @checked($isSelected)
                          class="material-radio mt-1 h-4 w-4 accent-slate-900 cursor-pointer"
                        />
                        <span>
                          <span class="block text-sm font-semibold">{{ $option['label'] }}</span>
                          <span class="material-subtitle block text-xs {{ $isSelected ? 'text-slate-300' : 'text-slate-500' }}">
                            {{ $option['subtitle'] }}
                          </span>
                        </span>
                      </span>
                      <span class="font-mono text-sm font-semibold tabular-nums whitespace-nowrap shrink-0">
                        {{ $formatUah($option['price']) }}
                      </span>
                    </label>
                  @endforeach
                </div>
                @error('coffin_material')
                  <p role="alert" class="text-xs font-medium text-red-700">{{ $message }}</p>
                @enderror
              </fieldset>

              <fieldset class="space-y-3">
                <legend class="text-sm font-semibold text-slate-900">
                  Додаткові опції та спецпослуги
                </legend>
                <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  @foreach ($extrasCatalog as $extraKey => $option)
                    @php
                      $checked = in_array($extraKey, $selectedExtras, true);
                      $isAmber = $option['tone'] === 'amber';
                    @endphp
                    <label
                      for="opt-{{ $extraKey }}"
                      class="extra-option flex min-h-14 cursor-pointer items-start justify-between gap-3 rounded-lg border p-3.5 transition-colors {{ $checked ? ($isAmber ? 'border-amber-700 bg-amber-50/60' : 'border-slate-900 bg-slate-50') : 'border-slate-200 bg-white hover:bg-slate-50' }}"
                      data-tone="{{ $option['tone'] }}"
                    >
                      <span class="flex items-start gap-3">
                        <input
                          id="opt-{{ $extraKey }}"
                          name="extras[]"
                          type="checkbox"
                          value="{{ $extraKey }}"
                          data-price="{{ $option['price'] }}"
                          @checked($checked)
                          class="extra-checkbox mt-0.5 h-4 w-4 rounded border-slate-300 accent-slate-900 cursor-pointer"
                        />
                        <span>
                          <span class="block text-sm font-semibold text-slate-900">{{ $option['label'] }}</span>
                          <span class="mt-0.5 block text-xs leading-snug text-slate-500">{{ $option['subtitle'] }}</span>
                        </span>
                      </span>
                      <span class="font-mono text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 {{ $isAmber ? 'text-amber-800' : 'text-slate-700' }}">
                        +{{ $formatUah($option['price']) }}
                      </span>
                    </label>
                  @endforeach
                </div>
              </fieldset>

              <div class="flex flex-col gap-4 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span class="block text-xs text-slate-500">
                    Попередня оцінка за поточними параметрами
                  </span>
                  <span id="live-preview-total" class="font-mono text-lg font-semibold tabular-nums text-slate-900">
                    6 700 ₴
                  </span>
                </div>

                <button
                  type="submit"
                  class="inline-flex min-h-11 items-center justify-center rounded-lg bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  Розрахувати та оформити чек
                </button>
              </div>
            </form>
          </section>

          <aside
            aria-labelledby="receipt-heading"
            class="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
          >
            @php
              $receiptOrder = $activeReceipt['order'] ?? null;
              $breakdown = $activeReceipt['breakdown'] ?? null;
            @endphp

            <div class="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <p class="text-xs font-medium text-slate-500">
                  {{ $isNewlyCreated ? 'Щойно оформлений кошторис' : 'Вибраний товарний чек' }}
                </p>
                <h2 id="receipt-heading" class="mt-0.5 font-display text-2xl font-bold text-slate-900">
                  {{ $receiptOrder ? 'Чек №'.str_pad((string) $receiptOrder->id, 4, '0', STR_PAD_LEFT) : 'Кошторис похорону' }}
                </h2>
              </div>

              @if ($receiptOrder)
                <button
                  type="button"
                  id="copy-receipt-btn"
                  class="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0"
                >
                  Скопіювати чек
                </button>
              @endif
            </div>

            @if (!$receiptOrder || !$breakdown)
              <div class="py-10 text-center">
                <p class="text-sm font-medium text-slate-700">Ще не оформлено жодного чеку.</p>
                <p class="mt-1 text-xs text-slate-500">
                  Заповніть форму ліворуч та натисніть «Розрахувати та оформити чек».
                </p>
              </div>
            @else
              @php
                $receiptClients = $receiptOrder->clients ?? [['name' => $receiptOrder->client_name, 'age' => $receiptOrder->client_age]];
              @endphp
              <div id="receipt-body" class="mt-5 space-y-5">
                <div class="space-y-1.5 text-xs text-slate-600">
                  <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span class="font-mono tabular-nums text-slate-500">
                      {{ $receiptOrder->quantity }} {{ $receiptOrder->quantity === 1 ? 'місце' : ($receiptOrder->quantity < 5 ? 'місця' : 'місць') }}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span class="font-mono tabular-nums text-slate-500">
                      {{ $receiptOrder->created_at?->format('d.m.Y, H:i') }}
                    </span>
                  </div>
                  <p class="text-slate-800">
                    @foreach ($receiptClients as $cIdx => $person)
                      @if ($cIdx > 0)
                        <span aria-hidden="true" class="mx-1.5 text-slate-400">·</span>
                      @endif
                      <span class="font-semibold text-slate-900">{{ $person['name'] }}</span>
                      <span class="font-mono tabular-nums text-slate-500">({{ $person['age'] }} р.)</span>
                    @endforeach
                  </p>
                </div>

                <div class="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3.5">
                  <p class="text-xs font-medium text-slate-500">Висновок калькулятора</p>
                  <p class="mt-1 font-display text-lg font-semibold leading-snug text-slate-900">
                    «{{ $receiptOrder->receipt_note }}»
                  </p>
                </div>

                <dl class="divide-y divide-slate-200 text-sm">
                  <div class="flex items-center justify-between gap-4 py-2.5">
                    <dt class="text-slate-600">
                      Труна ({{ $coffinCatalog[$receiptOrder->coffin_material]['label'] ?? $receiptOrder->coffin_material }})
                    </dt>
                    <dd class="font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap shrink-0">
                      {{ $formatUah($breakdown['coffin_unit_cost']) }}
                    </dd>
                  </div>

                  <div class="flex items-center justify-between gap-4 py-2.5">
                    <dt class="text-slate-600">Базове копання ями</dt>
                    <dd class="font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap shrink-0">
                      {{ $formatUah($breakdown['digging_unit_cost']) }}
                    </dd>
                  </div>

                  @foreach ($breakdown['extra_items'] as $item)
                    <div class="flex items-center justify-between gap-4 py-2.5">
                      <dt class="{{ $item['tone'] === 'amber' ? 'text-amber-800' : 'text-slate-600' }}">
                        {{ $item['label'] }}
                      </dt>
                      <dd class="font-mono tabular-nums font-medium whitespace-nowrap shrink-0 {{ $item['tone'] === 'amber' ? 'text-amber-800' : 'text-slate-900' }}">
                        +{{ $formatUah($item['amount']) }}
                      </dd>
                    </div>
                  @endforeach

                  @if ($receiptOrder->quantity > 1)
                    <div class="flex items-center justify-between gap-4 py-2.5">
                      <dt class="text-slate-600">Вартість за 1 місце</dt>
                      <dd class="font-mono tabular-nums font-medium text-slate-700 whitespace-nowrap shrink-0">
                        {{ $formatUah($breakdown['unit_subtotal']) }}
                      </dd>
                    </div>
                    <div class="flex items-center justify-between gap-4 py-2.5">
                      <dt class="text-slate-600">Проміжний підсумок (×{{ $receiptOrder->quantity }})</dt>
                      <dd class="font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap shrink-0">
                        {{ $formatUah($breakdown['gross_subtotal']) }}
                      </dd>
                    </div>
                  @endif

                  @if ($breakdown['wholesale_discount_amount'] > 0)
                    <div class="flex items-center justify-between gap-4 py-2.5">
                      <dt class="text-emerald-700">Знижка за «опт» (−15%)</dt>
                      <dd class="font-mono tabular-nums font-semibold text-emerald-700 whitespace-nowrap shrink-0">
                        −{{ $formatUah($breakdown['wholesale_discount_amount']) }}
                      </dd>
                    </div>
                  @endif

                  @if ($breakdown['age_discount_amount'] > 0)
                    <div class="flex items-center justify-between gap-4 py-2.5">
                      <dt class="text-emerald-700">
                        Знижка за поважний вік (−10%{{ $receiptOrder->quantity > 1 && $breakdown['eligible_age_clients_count'] < $receiptOrder->quantity ? ' для '.$breakdown['eligible_age_clients_count'].' з '.$receiptOrder->quantity : '' }})
                      </dt>
                      <dd class="font-mono tabular-nums font-semibold text-emerald-700 whitespace-nowrap shrink-0">
                        −{{ $formatUah($breakdown['age_discount_amount']) }}
                      </dd>
                    </div>
                  @endif
                </dl>

                <div class="flex items-baseline justify-between gap-4 border-t-2 border-slate-900 pt-4">
                  <div class="min-w-0">
                    <span class="block text-sm font-semibold text-slate-900">До сплати</span>
                    <span class="block text-xs text-slate-500">{{ $receiptOrder->discount_reason }}</span>
                  </div>
                  <span class="font-mono text-2xl font-semibold tabular-nums text-slate-900 whitespace-nowrap shrink-0">
                    {{ $formatUah($receiptOrder->total_cost) }}
                  </span>
                </div>

                <textarea id="receipt-copy-text" class="sr-only" readonly>Ритуальне бюро RitualCalc — Чек №{{ str_pad((string) $receiptOrder->id, 4, '0', STR_PAD_LEFT) }}
Клієнти ({{ $receiptOrder->quantity }}): {{ collect($receiptClients)->map(fn ($p) => $p['name'].' ('.$p['age'].' р.)')->implode(', ') }}
Матеріал труни: {{ $coffinCatalog[$receiptOrder->coffin_material]['label'] ?? $receiptOrder->coffin_material }}
Сума без знижок: {{ $formatUah($breakdown['gross_subtotal']) }}
Знижка: −{{ $formatUah($receiptOrder->discount_amount) }} ({{ $receiptOrder->discount_reason }})
До сплати: {{ $formatUah($receiptOrder->total_cost) }}
Вердикт: {{ $receiptOrder->receipt_note }}</textarea>
              </div>
            @endif
          </aside>
        </div>
      </section>

      <section id="recent-orders" aria-labelledby="recent-orders-heading" class="rounded-xl border border-slate-200 bg-white">
        <div class="flex flex-col gap-4 border-b border-slate-200 p-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 id="recent-orders-heading" class="font-display text-2xl font-bold text-slate-900">
              Останні 10 оформлених «клієнтів»
            </h2>
            <p class="mt-1 text-xs text-slate-600">
              У базі замовлень: <span class="font-mono tabular-nums font-semibold text-slate-900">{{ $stats['total_orders_count'] }}</span>
              <span aria-hidden="true" class="mx-1.5">·</span>
              Середній чек: <span class="font-mono tabular-nums font-semibold text-slate-900">{{ $formatUah($stats['average_check']) }}</span>
              <span aria-hidden="true" class="mx-1.5">·</span>
              Оберіть «Чек» праворуч, щоб відкрити кошторис
            </p>
          </div>

          <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div role="group" aria-label="Фільтр за матеріалом труни" class="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
              <button type="button" data-filter="all" class="filter-btn min-h-8 rounded-md bg-white px-2.5 py-1 text-xs font-medium text-slate-900 shadow-sm whitespace-nowrap shrink-0">
                Усі
              </button>
              @foreach ($coffinCatalog as $mKey => $mInfo)
                <button type="button" data-filter="{{ $mKey }}" class="filter-btn min-h-8 rounded-md px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0">
                  {{ explode(' ', $mInfo['short'])[0] }}
                </button>
              @endforeach
            </div>

            <label for="orders-search" class="sr-only">Пошук за імʼям клієнта або номером чеку</label>
            <input
              id="orders-search"
              type="search"
              placeholder="Пошук клієнта або №..."
              class="min-h-10 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 sm:w-44"
            />
          </div>
        </div>

        @if ($orders->isEmpty())
          <div class="p-10 text-center">
            <p class="text-sm font-medium text-slate-700">Журнал замовлень порожній.</p>
          </div>
        @else
          <div class="overflow-x-auto">
            <table class="w-full border-collapse text-left text-sm">
              <thead>
                <tr class="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                  <th scope="col" class="py-3 pl-6 pr-2.5 whitespace-nowrap">Чек</th>
                  <th scope="col" class="px-2.5 py-3">Клієнт</th>
                  <th scope="col" class="px-2.5 py-3 text-right whitespace-nowrap">Вік</th>
                  <th scope="col" class="px-2.5 py-3 whitespace-nowrap">Труна</th>
                  <th scope="col" class="px-2.5 py-3">Опції</th>
                  <th scope="col" class="px-2.5 py-3 text-right whitespace-nowrap">Знижка</th>
                  <th scope="col" class="px-2.5 py-3 text-right whitespace-nowrap">Разом</th>
                  <th scope="col" class="px-2.5 py-3 text-right whitespace-nowrap">Оформлено</th>
                  <th scope="col" class="py-3 pl-2.5 pr-6 text-right whitespace-nowrap">Дія</th>
                </tr>
              </thead>
              <tbody id="orders-table-body" class="divide-y divide-slate-200">
                @foreach ($orders as $order)
                  @php
                    $isCurrent = $receiptOrder && $receiptOrder->id === $order->id;
                    $orderClients = $order->clients ?? [['name' => $order->client_name, 'age' => $order->client_age]];
                    $agesSummary = count($orderClients) > 1
                      ? collect($orderClients)->pluck('age')->implode(', ')
                      : (string) $order->client_age;
                    $optionShorts = collect($order->selected_extras ?? [])
                      ->map(fn ($k) => $extrasCatalog[$k]['short'] ?? $k)
                      ->implode(' · ');
                    $receiptCode = '№'.str_pad((string) $order->id, 4, '0', STR_PAD_LEFT);
                  @endphp
                  <tr
                    data-material="{{ $order->coffin_material }}"
                    data-search="{{ mb_strtolower($order->client_name.' '.$receiptCode) }}"
                    class="order-row transition-colors {{ $isCurrent ? 'bg-slate-100/90' : 'hover:bg-slate-50' }}"
                  >
                    <td class="py-3 pl-6 pr-2.5 font-mono text-xs font-semibold tabular-nums text-slate-700 whitespace-nowrap">
                      {{ $receiptCode }}
                    </td>
                    <td class="px-2.5 py-3 font-medium text-slate-900 whitespace-nowrap">
                      <span title="{{ $order->client_name }}" class="inline-block max-w-[170px] truncate align-bottom">
                        {{ $order->client_name }}
                      </span>
                      @if ($order->quantity > 1)
                        <span class="ml-1.5 font-mono text-xs tabular-nums text-slate-500">(×{{ $order->quantity }})</span>
                      @endif
                    </td>
                    <td class="px-2.5 py-3 text-right font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                      {{ $agesSummary }}
                    </td>
                    <td class="px-2.5 py-3 text-slate-700 whitespace-nowrap">
                      {{ $coffinCatalog[$order->coffin_material]['short'] ?? $order->coffin_material }}
                    </td>
                    <td class="px-2.5 py-3 text-xs text-slate-600">
                      <span class="inline-block max-w-[200px] truncate align-bottom">
                        {{ $optionShorts !== '' ? $optionShorts : 'Стандарт' }}
                      </span>
                    </td>
                    <td class="px-2.5 py-3 text-right font-mono tabular-nums text-xs text-emerald-700 whitespace-nowrap">
                      {{ $order->discount_amount > 0 ? '−'.$formatUah($order->discount_amount) : '—' }}
                    </td>
                    <td class="px-2.5 py-3 text-right font-mono font-semibold tabular-nums text-slate-900 whitespace-nowrap">
                      {{ $formatUah($order->total_cost) }}
                    </td>
                    <td class="px-2.5 py-3 text-right font-mono text-xs tabular-nums text-slate-500 whitespace-nowrap">
                      {{ $order->created_at?->format('d.m.Y, H:i') }}
                    </td>
                    <td class="py-3 pl-2.5 pr-6 text-right whitespace-nowrap">
                      <a
                        href="{{ route('funeral.index', ['order' => $order->id]) }}"
                        class="inline-flex min-h-8 items-center rounded-md px-2.5 py-1 text-xs font-medium transition-colors {{ $isCurrent ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900' }}"
                      >
                        {{ $isCurrent ? 'Відкрито' : 'Чек' }}
                      </a>
                    </td>
                  </tr>
                @endforeach
              </tbody>
            </table>
          </div>
        @endif
      </section>

      <section id="tariffs" aria-labelledby="tariffs-heading" class="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div class="mb-6 border-b border-slate-200 pb-4">
          <h2 id="tariffs-heading" class="font-display text-2xl font-bold text-slate-900">
            Прайс-лист та правила знижок
          </h2>
          <p class="mt-1 text-sm text-slate-600">
            Усі розрахунки виконуються на сервері перед збереженням у базу даних.
          </p>
        </div>

        <div class="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <h3 class="text-sm font-semibold text-slate-900">01. Матеріал труни</h3>
            <dl class="mt-3 divide-y divide-slate-200 text-sm">
              @foreach ($coffinCatalog as $item)
                <div class="flex items-center justify-between gap-3 py-2">
                  <dt class="text-slate-600">{{ $item['label'] }}</dt>
                  <dd class="font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap shrink-0">
                    {{ $formatUah($item['price']) }}
                  </dd>
                </div>
              @endforeach
            </dl>
          </div>

          <div>
            <h3 class="text-sm font-semibold text-slate-900">02. Супровід та спецпослуги</h3>
            <dl class="mt-3 divide-y divide-slate-200 text-sm">
              <div class="flex items-center justify-between gap-3 py-2">
                <dt class="text-slate-600">Базове копання</dt>
                <dd class="font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap shrink-0">
                  {{ $formatUah($baseDiggingCost) }}
                </dd>
              </div>
              @foreach ($extrasCatalog as $opt)
                <div class="flex items-center justify-between gap-3 py-2">
                  <dt class="{{ $opt['tone'] === 'amber' ? 'text-amber-800' : 'text-slate-600' }}">
                    {{ $opt['label'] }}
                  </dt>
                  <dd class="font-mono tabular-nums font-medium whitespace-nowrap shrink-0 {{ $opt['tone'] === 'amber' ? 'text-amber-800' : 'text-slate-900' }}">
                    +{{ $formatUah($opt['price']) }}
                  </dd>
                </div>
              @endforeach
            </dl>
          </div>

          <div>
            <h3 class="text-sm font-semibold text-slate-900">03. Автоматичні пільги</h3>
            <dl class="mt-3 divide-y divide-slate-200 text-sm">
              <div class="flex items-center justify-between gap-3 py-2">
                <dt class="text-slate-600">За «опт» (від 2 місць)</dt>
                <dd class="font-mono tabular-nums font-semibold text-emerald-700 whitespace-nowrap shrink-0">−15%</dd>
              </div>
              <div class="flex items-center justify-between gap-3 py-2">
                <dt class="text-slate-600">За поважний вік (70+ років)</dt>
                <dd class="font-mono tabular-nums font-semibold text-emerald-700 whitespace-nowrap shrink-0">−10%</dd>
              </div>
              <div class="flex items-center justify-between gap-3 py-2">
                <dt class="text-slate-600">Допустимий вік клієнта</dt>
                <dd class="font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap shrink-0">18–100 р.</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </main>

    <footer class="border-t border-slate-200 bg-white">
      <div class="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p>Ритуальне бюро «RitualCalc» · «З такими запитами дешевше просто розвіяти над Дніпром»</p>
        <p class="font-mono tabular-nums">Усі ціни вказані у гривнях (₴)</p>
      </div>
    </footer>

    <script>
      (function () {
        const BASE_DIGGING = {{ $baseDiggingCost }};
        const qtyInput = document.getElementById('order-quantity');
        const qtyMinus = document.getElementById('qty-minus');
        const qtyPlus = document.getElementById('qty-plus');
        const holdersList = document.getElementById('client-holders-list');
        const clientsLegend = document.getElementById('clients-legend');
        const previewEl = document.getElementById('live-preview-total');
        const resetBtn = document.getElementById('reset-calc-btn');
        const copyBtn = document.getElementById('copy-receipt-btn');
        const searchInput = document.getElementById('orders-search');
        const filterButtons = document.querySelectorAll('.filter-btn');
        const orderRows = document.querySelectorAll('.order-row');

        function formatUah(value) {
          return Math.round(value).toLocaleString('uk-UA') + ' ₴';
        }

        function createHolderNode(idx, total, nameVal, ageVal) {
          const row = document.createElement('div');
          row.className = 'client-holder grid grid-cols-1 gap-4 p-4 sm:grid-cols-12';
          row.dataset.index = String(idx);

          const nameWrap = document.createElement('div');
          nameWrap.className = 'sm:col-span-8';
          const nameLabel = document.createElement('label');
          nameLabel.htmlFor = 'client-name-' + idx;
          nameLabel.className = 'client-name-label block text-xs font-semibold text-slate-700';
          nameLabel.textContent = total > 1 ? 'Клієнт №' + (idx + 1) + ' — Імʼя або позивний' : 'Клієнт або позивний';

          const nameInput = document.createElement('input');
          nameInput.id = 'client-name-' + idx;
          nameInput.name = 'clients[' + idx + '][name]';
          nameInput.type = 'text';
          nameInput.maxLength = 80;
          nameInput.value = nameVal || '';
          nameInput.placeholder = idx === 0 ? 'Напр., Пан Микола (необовʼязково)' : 'Клієнт №' + (idx + 1) + ' (необовʼязково)';
          nameInput.className = 'client-name-input mt-1.5 block w-full min-h-11 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900';

          nameWrap.appendChild(nameLabel);
          nameWrap.appendChild(nameInput);

          const ageWrap = document.createElement('div');
          ageWrap.className = 'sm:col-span-4';
          const ageLabel = document.createElement('label');
          ageLabel.htmlFor = 'client-age-' + idx;
          ageLabel.className = 'client-age-label block text-xs font-semibold text-slate-700';
          ageLabel.textContent = total > 1 ? 'Вік №' + (idx + 1) : 'Вік клієнта';

          const ageInput = document.createElement('input');
          ageInput.id = 'client-age-' + idx;
          ageInput.name = 'clients[' + idx + '][age]';
          ageInput.type = 'number';
          ageInput.inputMode = 'numeric';
          ageInput.min = '18';
          ageInput.max = '100';
          ageInput.value = ageVal || '';
          ageInput.placeholder = '18–100';
          ageInput.className = 'client-age-input mt-1.5 block w-full min-h-11 rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm tabular-nums text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900';
          ageInput.addEventListener('input', updatePreview);

          const hint = document.createElement('p');
          hint.className = 'mt-1 text-xs text-slate-500';
          hint.textContent = '18–100 р. · 70+ дає −10%';

          ageWrap.appendChild(ageLabel);
          ageWrap.appendChild(ageInput);
          ageWrap.appendChild(hint);

          row.appendChild(nameWrap);
          row.appendChild(ageWrap);
          return row;
        }

        function syncHolders(targetQty) {
          const qty = Math.max(1, Math.min(10, parseInt(targetQty, 10) || 1));
          qtyInput.value = String(qty);
          qtyMinus.disabled = qty <= 1;
          qtyPlus.disabled = qty >= 10;

          const currentHolders = Array.from(holdersList.querySelectorAll('.client-holder'));
          while (currentHolders.length < qty) {
            const idx = currentHolders.length;
            const node = createHolderNode(idx, qty, '', '');
            holdersList.appendChild(node);
            currentHolders.push(node);
          }
          while (currentHolders.length > qty) {
            const last = currentHolders.pop();
            last.remove();
          }

          currentHolders.forEach(function (holder, idx) {
            const nLabel = holder.querySelector('.client-name-label');
            const aLabel = holder.querySelector('.client-age-label');
            if (nLabel) {
              nLabel.textContent = qty > 1 ? 'Клієнт №' + (idx + 1) + ' — Імʼя або позивний' : 'Клієнт або позивний';
            }
            if (aLabel) {
              aLabel.textContent = qty > 1 ? 'Вік №' + (idx + 1) : 'Вік клієнта';
            }
          });

          const unitWord = qty === 1 ? 'місце' : (qty < 5 ? 'місця' : 'місць');
          clientsLegend.textContent = 'Дані клієнтів (' + qty + ' ' + unitWord + ')';
          updatePreview();
        }

        function updateMaterialStyles() {
          document.querySelectorAll('.material-option').forEach(function (label) {
            const radio = label.querySelector('.material-radio');
            const subtitle = label.querySelector('.material-subtitle');
            if (radio && radio.checked) {
              label.classList.remove('bg-white', 'text-slate-900', 'hover:bg-slate-50');
              label.classList.add('bg-slate-900', 'text-white');
              if (subtitle) {
                subtitle.classList.remove('text-slate-500');
                subtitle.classList.add('text-slate-300');
              }
            } else {
              label.classList.remove('bg-slate-900', 'text-white');
              label.classList.add('bg-white', 'text-slate-900', 'hover:bg-slate-50');
              if (subtitle) {
                subtitle.classList.remove('text-slate-300');
                subtitle.classList.add('text-slate-500');
              }
            }
          });
        }

        function updateExtraStyles() {
          document.querySelectorAll('.extra-option').forEach(function (label) {
            const box = label.querySelector('.extra-checkbox');
            const isAmber = label.dataset.tone === 'amber';
            label.classList.remove('border-slate-900', 'bg-slate-50', 'border-amber-700', 'bg-amber-50/60', 'border-slate-200', 'bg-white', 'hover:bg-slate-50');
            if (box && box.checked) {
              if (isAmber) {
                label.classList.add('border-amber-700', 'bg-amber-50/60');
              } else {
                label.classList.add('border-slate-900', 'bg-slate-50');
              }
            } else {
              label.classList.add('border-slate-200', 'bg-white', 'hover:bg-slate-50');
            }
          });
        }

        function updatePreview() {
          const qty = Math.max(1, Math.min(10, parseInt(qtyInput.value, 10) || 1));
          const ageInputs = holdersList.querySelectorAll('.client-age-input');
          let eligibleCount = 0;
          let validAges = true;

          ageInputs.forEach(function (input) {
            const raw = input.value.trim();
            const num = Number(raw);
            if (raw === '' || !Number.isInteger(num) || num < 18 || num > 100) {
              validAges = false;
            } else if (num >= 70) {
              eligibleCount += 1;
            }
          });

          if (!validAges) {
            previewEl.textContent = 'Заповніть вік (18–100) для всіх місць';
            return;
          }

          const selectedRadio = document.querySelector('.material-radio:checked');
          const coffinPrice = selectedRadio ? Number(selectedRadio.dataset.price || 0) : 0;
          let extrasSum = 0;
          document.querySelectorAll('.extra-checkbox:checked').forEach(function (box) {
            extrasSum += Number(box.dataset.price || 0);
          });

          const gross = (coffinPrice + BASE_DIGGING + extrasSum) * qty;
          const wholesaleDiscount = qty >= 2 ? Math.round(gross * 0.15) : 0;
          const afterWholesale = gross - wholesaleDiscount;
          const ageDiscount = eligibleCount > 0
            ? Math.round(afterWholesale * (eligibleCount / qty) * 0.10)
            : 0;

          previewEl.textContent = formatUah(Math.max(0, gross - wholesaleDiscount - ageDiscount));
        }

        qtyMinus.addEventListener('click', function () {
          syncHolders((parseInt(qtyInput.value, 10) || 1) - 1);
        });
        qtyPlus.addEventListener('click', function () {
          syncHolders((parseInt(qtyInput.value, 10) || 1) + 1);
        });
        qtyInput.addEventListener('change', function () {
          syncHolders(qtyInput.value);
        });

        holdersList.querySelectorAll('.client-age-input').forEach(function (input) {
          input.addEventListener('input', updatePreview);
        });

        document.querySelectorAll('.material-radio').forEach(function (radio) {
          radio.addEventListener('change', function () {
            updateMaterialStyles();
            updatePreview();
          });
        });

        document.querySelectorAll('.extra-checkbox').forEach(function (box) {
          box.addEventListener('change', function () {
            updateExtraStyles();
            updatePreview();
          });
        });

        if (resetBtn) {
          resetBtn.addEventListener('click', function () {
            syncHolders(1);
            const name0 = document.getElementById('client-name-0');
            const age0 = document.getElementById('client-age-0');
            if (name0) name0.value = '';
            if (age0) {
              age0.value = '68';
              age0.focus();
            }
            const pineRadio = document.getElementById('coffin-pine');
            if (pineRadio) pineRadio.checked = true;
            document.querySelectorAll('.extra-checkbox').forEach(function (box) {
              box.checked = false;
            });
            updateMaterialStyles();
            updateExtraStyles();
            updatePreview();
            document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' });
          });
        }

        if (copyBtn) {
          copyBtn.addEventListener('click', function () {
            const textArea = document.getElementById('receipt-copy-text');
            if (!textArea || !navigator.clipboard) return;
            navigator.clipboard.writeText(textArea.value).then(function () {
              copyBtn.textContent = 'Скопійовано';
              setTimeout(function () {
                copyBtn.textContent = 'Скопіювати чек';
              }, 1800);
            }).catch(function () {});
          });
        }

        let currentFilter = 'all';
        function applyTableFilter() {
          const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
          orderRows.forEach(function (row) {
            const matchesMaterial = currentFilter === 'all' || row.dataset.material === currentFilter;
            const matchesSearch = q === '' || (row.dataset.search || '').includes(q);
            row.style.display = matchesMaterial && matchesSearch ? '' : 'none';
          });
        }

        filterButtons.forEach(function (btn) {
          btn.addEventListener('click', function () {
            currentFilter = btn.dataset.filter || 'all';
            filterButtons.forEach(function (b) {
              b.classList.remove('bg-white', 'text-slate-900', 'shadow-sm');
              b.classList.add('text-slate-600');
            });
            btn.classList.add('bg-white', 'text-slate-900', 'shadow-sm');
            btn.classList.remove('text-slate-600');
            applyTableFilter();
          });
        });

        if (searchInput) {
          searchInput.addEventListener('input', applyTableFilter);
        }

        qtyMinus.disabled = (parseInt(qtyInput.value, 10) || 1) <= 1;
        qtyPlus.disabled = (parseInt(qtyInput.value, 10) || 1) >= 10;
        updatePreview();
      })();
    </script>
  </body>
</html>
