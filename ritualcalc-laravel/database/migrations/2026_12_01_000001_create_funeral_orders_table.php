<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('funeral_orders', function (Blueprint $table): void {
            $table->id();
            $table->string('client_name');
            $table->unsignedTinyInteger('client_age');
            $table->json('clients');
            $table->string('coffin_material', 32);
            $table->boolean('has_orchestra')->default(false);
            $table->boolean('winter_digging')->default(false);
            $table->json('selected_extras');
            $table->unsignedTinyInteger('quantity')->default(1);
            $table->unsignedInteger('coffin_cost');
            $table->unsignedInteger('options_cost');
            $table->unsignedInteger('discount_amount')->default(0);
            $table->string('discount_reason');
            $table->unsignedInteger('total_cost');
            $table->string('receipt_note');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('funeral_orders');
    }
};
