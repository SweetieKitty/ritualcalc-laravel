<?php

namespace Tests\Feature;

use App\Models\FuneralOrder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FuneralCalculatorTest extends TestCase
{
    use RefreshDatabase;

    public function test_home_page_renders_and_shows_last_10_orders(): void
    {
        for ($i = 1; $i <= 12; $i++) {
            FuneralOrder::create([
                'client_name' => "Клієнт №{$i}",
                'client_age' => 40 + $i,
                'clients' => [['name' => "Клієнт №{$i}", 'age' => 40 + $i]],
                'coffin_material' => 'pine',
                'has_orchestra' => false,
                'winter_digging' => false,
                'selected_extras' => [],
                'quantity' => 1,
                'coffin_cost' => 4500,
                'options_cost' => 2200,
                'discount_amount' => 0,
                'discount_reason' => 'Без пільг',
                'total_cost' => 6700,
                'receipt_note' => 'Оформлено за стандартом',
            ]);
        }

        $response = $this->get('/');

        $response->assertStatus(200);
        $response->assertSee('Клієнт №12');
        $response->assertSee('Клієнт №3');
        $response->assertDontSee('Клієнт №2');
    }

    public function test_validation_rejects_age_outside_18_to_100(): void
    {
        $response = $this->post('/calculate', [
            'quantity' => 1,
            'clients' => [['name' => 'Юнак', 'age' => 15]],
            'coffin_material' => 'pine',
        ]);

        $response->assertSessionHasErrors(['clients.0.age']);
        $this->assertDatabaseCount('funeral_orders', 0);
    }

    public function test_calculate_endpoint_persists_multi_client_order(): void
    {
        $response = $this->post('/calculate', [
            'quantity' => 2,
            'clients' => [
                ['name' => 'Діма', 'age' => 34],
                ['name' => 'Баба Зіна', 'age' => 81],
            ],
            'coffin_material' => 'black_bag',
            'extras' => ['vipPlot', 'catering'],
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('funeral_orders', [
            'client_name' => 'Діма, Баба Зіна',
            'quantity' => 2,
            'coffin_material' => 'black_bag',
        ]);
    }
}
