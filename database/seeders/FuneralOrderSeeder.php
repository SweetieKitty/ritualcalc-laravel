<?php

namespace Database\Seeders;

use App\Models\FuneralOrder;
use Illuminate\Database\Seeder;

class FuneralOrderSeeder extends Seeder
{
    public function run(): void
    {
        if (FuneralOrder::count() > 0) {
            return;
        }

        $orders = [
            [
                'client_name' => 'Пан Петро К.',
                'client_age' => 78,
                'clients' => [['name' => 'Пан Петро К.', 'age' => 78]],
                'coffin_material' => 'oak',
                'has_orchestra' => true,
                'winter_digging' => true,
                'selected_extras' => ['orchestra', 'winterDigging'],
                'quantity' => 1,
                'coffin_cost' => 14000,
                'options_cost' => 11500,
                'discount_amount' => 2550,
                'discount_reason' => 'Знижка за поважний вік 70+ (−10%)',
                'total_cost' => 22950,
                'receipt_note' => 'З такими запитами дешевше просто розвіяти над Дніпром',
            ],
            [
                'client_name' => 'Галина Іванівна',
                'client_age' => 84,
                'clients' => [['name' => 'Галина Іванівна', 'age' => 84]],
                'coffin_material' => 'carpet',
                'has_orchestra' => false,
                'winter_digging' => true,
                'selected_extras' => ['winterDigging', 'mourners'],
                'quantity' => 1,
                'coffin_cost' => 1200,
                'options_cost' => 7800,
                'discount_amount' => 900,
                'discount_reason' => 'Знижка за поважний вік 70+ (−10%)',
                'total_cost' => 8100,
                'receipt_note' => 'Килим зі стіни нарешті знадобився — навіть міль розчулилась',
            ],
            [
                'client_name' => 'Тарас «Програміст»',
                'client_age' => 34,
                'clients' => [['name' => 'Тарас «Програміст»', 'age' => 34]],
                'coffin_material' => 'cardboard',
                'has_orchestra' => true,
                'winter_digging' => false,
                'selected_extras' => ['orchestra', 'soberDiggers', 'vipPlot'],
                'quantity' => 1,
                'coffin_cost' => 250,
                'options_cost' => 12850,
                'discount_amount' => 0,
                'discount_reason' => 'Без пільг',
                'total_cost' => 13100,
                'receipt_note' => 'З такими запитами дешевше просто розвіяти над Дніпром',
            ],
            [
                'client_name' => 'Оксана, Кум Валера',
                'client_age' => 62,
                'clients' => [
                    ['name' => 'Оксана', 'age' => 62],
                    ['name' => 'Кум Валера', 'age' => 59],
                ],
                'coffin_material' => 'black_bag',
                'has_orchestra' => false,
                'winter_digging' => false,
                'selected_extras' => ['catering'],
                'quantity' => 2,
                'coffin_cost' => 170,
                'options_cost' => 10200,
                'discount_amount' => 1556,
                'discount_reason' => 'Знижка за «опт» (−15%)',
                'total_cost' => 8814,
                'receipt_note' => 'За таке олівʼє родичі пробачать усе, навіть відсутність спадку',
            ],
            [
                'client_name' => 'Віктор Семенович, Пані Леся',
                'client_age' => 91,
                'clients' => [
                    ['name' => 'Віктор Семенович', 'age' => 91],
                    ['name' => 'Пані Леся', 'age' => 88],
                ],
                'coffin_material' => 'oak',
                'has_orchestra' => true,
                'winter_digging' => false,
                'selected_extras' => ['orchestra'],
                'quantity' => 2,
                'coffin_cost' => 28000,
                'options_cost' => 15400,
                'discount_amount' => 10199,
                'discount_reason' => 'Знижка за «опт» (−15%) + за поважний вік 70+ (−10%)',
                'total_cost' => 33201,
                'receipt_note' => 'З такими запитами дешевше просто розвіяти над Дніпром',
            ],
        ];

        foreach ($orders as $order) {
            FuneralOrder::create($order);
        }
    }
}
