<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FuneralOrder extends Model
{
    protected $fillable = [
        'client_name',
        'client_age',
        'clients',
        'coffin_material',
        'has_orchestra',
        'winter_digging',
        'selected_extras',
        'quantity',
        'coffin_cost',
        'options_cost',
        'discount_amount',
        'discount_reason',
        'total_cost',
        'receipt_note',
    ];

    protected $casts = [
        'client_age' => 'integer',
        'clients' => 'array',
        'has_orchestra' => 'boolean',
        'winter_digging' => 'boolean',
        'selected_extras' => 'array',
        'quantity' => 'integer',
        'coffin_cost' => 'integer',
        'options_cost' => 'integer',
        'discount_amount' => 'integer',
        'total_cost' => 'integer',
    ];
}
