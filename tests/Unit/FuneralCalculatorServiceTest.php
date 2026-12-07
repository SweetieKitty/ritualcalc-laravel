<?php

namespace Tests\Unit;

use App\Services\FuneralCalculatorService;
use PHPUnit\Framework\TestCase;

class FuneralCalculatorServiceTest extends TestCase
{
    public function test_senior_oak_estimate_applies_age_discount_and_verdict(): void
    {
        $service = new FuneralCalculatorService();

        $estimate = $service->calculateEstimate([
            'clients' => [['name' => 'Пан Петро', 'age' => 80]],
            'coffin_material' => 'oak',
            'extras' => ['orchestra', 'winterDigging'],
            'quantity' => 1,
        ]);

        $this->assertSame(25500, $estimate['gross_subtotal']);
        $this->assertSame(0, $estimate['wholesale_discount_amount']);
        $this->assertSame(2550, $estimate['age_discount_amount']);
        $this->assertSame(22950, $estimate['total_cost']);
        $this->assertSame(
            'З такими запитами дешевше просто розвіяти над Дніпром',
            $estimate['receipt_note']
        );
    }

    public function test_mixed_age_wholesale_estimate_calculates_proportional_discount(): void
    {
        $service = new FuneralCalculatorService();

        $estimate = $service->calculateEstimate([
            'clients' => [
                ['name' => 'Олег', 'age' => 40],
                ['name' => 'Баба Зіна', 'age' => 81],
            ],
            'coffin_material' => 'black_bag',
            'extras' => ['vipPlot'],
            'quantity' => 2,
        ]);

        $this->assertSame(12970, $estimate['gross_subtotal']);
        $this->assertSame(1946, $estimate['wholesale_discount_amount']);
        $this->assertSame(551, $estimate['age_discount_amount']);
        $this->assertSame(1, $estimate['eligible_age_clients_count']);
        $this->assertSame(10473, $estimate['total_cost']);
    }
}
