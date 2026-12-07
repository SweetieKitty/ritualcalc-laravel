<?php

namespace App\Services;

use App\Models\FuneralOrder;
use Illuminate\Database\Eloquent\Collection;

class FuneralCalculatorService
{
    public const BASE_DIGGING_COST = 2200;
    public const AGE_DISCOUNT_THRESHOLD = 70;
    public const AGE_DISCOUNT_RATE = 0.10;
    public const WHOLESALE_MIN_QUANTITY = 2;
    public const WHOLESALE_DISCOUNT_RATE = 0.15;

    public const COFFIN_MATERIALS = [
        'pine',
        'oak',
        'cardboard',
        'carpet',
        'black_bag',
        'glass',
    ];

    public const EXTRA_OPTION_KEYS = [
        'orchestra',
        'winterDigging',
        'mourners',
        'soberDiggers',
        'vipPlot',
        'catering',
    ];

    public function getCoffinCatalog(): array
    {
        return [
            'pine' => [
                'id' => 'pine',
                'label' => 'Сосна',
                'short' => 'Сосна',
                'subtitle' => 'Класичний обрізний масив із базовою оббивкою',
                'price' => 4500,
            ],
            'oak' => [
                'id' => 'oak',
                'label' => 'Дуб',
                'short' => 'Дуб',
                'subtitle' => 'Морений дуб, латунна фурнітура та оксамит',
                'price' => 14000,
            ],
            'cardboard' => [
                'id' => 'cardboard',
                'label' => 'Картонна коробка з-під холодильника',
                'short' => 'Коробка (холодильник)',
                'subtitle' => 'Еко-мінімалізм «LG / Samsung», двошаровий гофрокартон',
                'price' => 250,
            ],
            'carpet' => [
                'id' => 'carpet',
                'label' => 'Перський килим зі стіни',
                'short' => 'Перський килим',
                'subtitle' => 'Ретро-рулон 1987 року, три автентичні молі в подарунок',
                'price' => 1200,
            ],
            'black_bag' => [
                'id' => 'black_bag',
                'label' => 'Чорний пакет «Максі-Люкс» 240 л',
                'short' => 'Чорний пакет',
                'subtitle' => 'Надміцний поліетилен із завʼязками — без зайвого пафосу',
                'price' => 85,
            ],
            'glass' => [
                'id' => 'glass',
                'label' => 'Скляний саркофаг з RGB-підсвіткою',
                'short' => 'Саркофаг RGB',
                'subtitle' => 'Загартоване скло, 144 Гц, щоб заздрили на сусідній алеї',
                'price' => 28500,
            ],
        ];
    }

    public function getExtrasCatalog(): array
    {
        return [
            'orchestra' => [
                'key' => 'orchestra',
                'label' => 'Наявність оркестру',
                'short' => 'Оркестр',
                'subtitle' => 'Духовий квартет із сумним тромбоном та хітами 90-х у мінорі',
                'price' => 5500,
                'tone' => 'default',
            ],
            'winterDigging' => [
                'key' => 'winterDigging',
                'label' => 'Копати взимку',
                'short' => 'Мерзла земля',
                'subtitle' => 'Націнка за мерзлу землю, лом і три терміни ненормативної лексики',
                'price' => 3800,
                'tone' => 'amber',
            ],
            'mourners' => [
                'key' => 'mourners',
                'label' => 'Професійні плакальниці',
                'short' => 'Плакальниці',
                'subtitle' => 'Три актриси з криком «На кого ж ти нас покинув?!» (навіть не знайомі)',
                'price' => 1800,
                'tone' => 'default',
            ],
            'soberDiggers' => [
                'key' => 'soberDiggers',
                'label' => 'Твереза бригада копачів',
                'short' => 'Твереза бригада',
                'subtitle' => 'Яма строго за рівнем, без перекурів і філософських бесід о 8-й ранку',
                'price' => 950,
                'tone' => 'default',
            ],
            'vipPlot' => [
                'key' => 'vipPlot',
                'label' => 'Елітне місце біля центральної алеї',
                'short' => 'Перша лінія',
                'subtitle' => 'Перша лінія від входу — щоб знайомі точно не пройшли повз',
                'price' => 4200,
                'tone' => 'default',
            ],
            'catering' => [
                'key' => 'catering',
                'label' => 'Поминки з тамадою та олівʼє',
                'short' => 'Поминки',
                'subtitle' => 'Три тости «за упокій», а далі — хто скільки витримає',
                'price' => 2900,
                'tone' => 'default',
            ],
        ];
    }

    public function buildReceiptNote(string $coffinMaterial, array $extras, int $totalCost): string
    {
        if (
            $totalCost >= 12000 ||
            $coffinMaterial === 'oak' ||
            $coffinMaterial === 'glass' ||
            (in_array('orchestra', $extras, true) && in_array('winterDigging', $extras, true))
        ) {
            return 'З такими запитами дешевше просто розвіяти над Дніпром';
        }

        if (in_array('vipPlot', $extras, true)) {
            return 'Перша лінія біля входу — навіть на тому світі кращий вид на вихід';
        }

        if (in_array('catering', $extras, true)) {
            return 'За таке олівʼє родичі пробачать усе, навіть відсутність спадку';
        }

        if ($coffinMaterial === 'black_bag') {
            return 'Тариф «Лоукост без багажу»: компактно, герметично, дешевше хіба над Дніпром';
        }

        if ($coffinMaterial === 'carpet') {
            return 'Килим зі стіни нарешті знадобився — навіть міль розчулилась';
        }

        if ($coffinMaterial === 'cardboard' && !in_array('orchestra', $extras, true)) {
            return 'Економ-клас «З-під холодильника»: дешевше хіба що розвіяти над Дніпром';
        }

        if (in_array('mourners', $extras, true)) {
            return 'Плакальниці відпрацюють кожну гривню — сусіди подумають, що ховають олігарха';
        }

        if (in_array('soberDiggers', $extras, true)) {
            return 'Твереза бригада впоралась за 40 хвилин — рекордна точність по лінійці';
        }

        if (in_array('winterDigging', $extras, true)) {
            return 'Мерзла земля взяла своє — але ж можна було просто розвіяти над Дніпром';
        }

        return 'Оформлено за стандартом: якщо передумаєте, завжди можна розвіяти над Дніпром';
    }

    public function calculateEstimate(array $input): array
    {
        $coffinCatalog = $this->getCoffinCatalog();
        $extrasCatalog = $this->getExtrasCatalog();

        $coffinMaterial = $input['coffin_material'];
        $coffinUnitCost = $coffinCatalog[$coffinMaterial]['price'];
        $diggingUnitCost = self::BASE_DIGGING_COST;

        $activeExtras = [];
        foreach (self::EXTRA_OPTION_KEYS as $key) {
            if (in_array($key, $input['extras'] ?? [], true)) {
                $activeExtras[] = $key;
            }
        }

        $extraItems = [];
        $extrasSum = 0;
        foreach ($activeExtras as $key) {
            $meta = $extrasCatalog[$key];
            $extrasSum += $meta['price'];
            $extraItems[] = [
                'key' => $meta['key'],
                'label' => $meta['label'],
                'amount' => $meta['price'],
                'tone' => $meta['tone'],
            ];
        }

        $unitSubtotal = $coffinUnitCost + $diggingUnitCost + $extrasSum;
        $quantity = max(1, (int) $input['quantity']);
        $grossSubtotal = $unitSubtotal * $quantity;

        $hasWholesale = $quantity >= self::WHOLESALE_MIN_QUANTITY;
        $wholesaleDiscountAmount = $hasWholesale
            ? (int) round($grossSubtotal * self::WHOLESALE_DISCOUNT_RATE)
            : 0;

        $afterWholesale = $grossSubtotal - $wholesaleDiscountAmount;

        $clients = $input['clients'] ?? [['name' => 'Анонімний клієнт', 'age' => 60]];
        $clientsCount = max(1, count($clients));
        $eligibleAgeCount = count(array_filter(
            $clients,
            static fn (array $person): bool => (int) $person['age'] >= self::AGE_DISCOUNT_THRESHOLD
        ));

        $ageDiscountAmount = $eligibleAgeCount > 0
            ? (int) round($afterWholesale * ($eligibleAgeCount / $clientsCount) * self::AGE_DISCOUNT_RATE)
            : 0;

        $totalDiscountAmount = $wholesaleDiscountAmount + $ageDiscountAmount;
        $totalCost = max(0, $grossSubtotal - $totalDiscountAmount);

        $discountParts = [];
        if ($hasWholesale) {
            $discountParts[] = 'за «опт» (−15%)';
        }
        if ($eligibleAgeCount > 0) {
            if ($clientsCount > 1 && $eligibleAgeCount < $clientsCount) {
                $discountParts[] = "за вік 70+ ({$eligibleAgeCount} з {$clientsCount}, −10%)";
            } else {
                $discountParts[] = 'за поважний вік 70+ (−10%)';
            }
        }

        $discountReason = count($discountParts) > 0
            ? 'Знижка '.implode(' + ', $discountParts)
            : 'Без пільг';

        $receiptNote = $this->buildReceiptNote($coffinMaterial, $activeExtras, $totalCost);

        return [
            'coffin_unit_cost' => $coffinUnitCost,
            'digging_unit_cost' => $diggingUnitCost,
            'extra_items' => $extraItems,
            'selected_extras' => $activeExtras,
            'unit_subtotal' => $unitSubtotal,
            'quantity' => $quantity,
            'gross_subtotal' => $grossSubtotal,
            'wholesale_discount_amount' => $wholesaleDiscountAmount,
            'age_discount_amount' => $ageDiscountAmount,
            'eligible_age_clients_count' => $eligibleAgeCount,
            'total_discount_amount' => $totalDiscountAmount,
            'discount_reason' => $discountReason,
            'total_cost' => $totalCost,
            'receipt_note' => $receiptNote,
        ];
    }

    public function createOrder(array $input): FuneralOrder
    {
        $breakdown = $this->calculateEstimate($input);
        $clients = $input['clients'];
        $summaryName = implode(', ', array_map(static fn (array $c): string => $c['name'], $clients));
        $primaryAge = (int) ($clients[0]['age'] ?? 60);
        $quantity = $breakdown['quantity'];

        $totalCoffinCost = $breakdown['coffin_unit_cost'] * $quantity;
        $totalOptionsCost = ($breakdown['unit_subtotal'] - $breakdown['coffin_unit_cost']) * $quantity;
        $selectedExtras = $breakdown['selected_extras'];

        return FuneralOrder::create([
            'client_name' => $summaryName,
            'client_age' => $primaryAge,
            'clients' => $clients,
            'coffin_material' => $input['coffin_material'],
            'has_orchestra' => in_array('orchestra', $selectedExtras, true),
            'winter_digging' => in_array('winterDigging', $selectedExtras, true),
            'selected_extras' => $selectedExtras,
            'quantity' => $quantity,
            'coffin_cost' => $totalCoffinCost,
            'options_cost' => $totalOptionsCost,
            'discount_amount' => $breakdown['total_discount_amount'],
            'discount_reason' => $breakdown['discount_reason'],
            'total_cost' => $breakdown['total_cost'],
            'receipt_note' => $breakdown['receipt_note'],
        ]);
    }

    public function getRecentOrders(int $limit = 10): Collection
    {
        return FuneralOrder::query()
            ->orderByDesc('id')
            ->limit($limit)
            ->get();
    }

    public function getStats(): array
    {
        return [
            'total_orders_count' => FuneralOrder::count(),
            'average_check' => (int) round((float) (FuneralOrder::avg('total_cost') ?? 0)),
        ];
    }

    public function attachBreakdown(FuneralOrder $order): array
    {
        $breakdown = $this->calculateEstimate([
            'clients' => $order->clients ?? [['name' => $order->client_name, 'age' => $order->client_age]],
            'coffin_material' => $order->coffin_material,
            'extras' => $order->selected_extras ?? [],
            'quantity' => $order->quantity,
        ]);

        return [
            'order' => $order,
            'breakdown' => $breakdown,
        ];
    }
}
