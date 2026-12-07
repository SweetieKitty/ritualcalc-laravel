<?php

use App\Http\Controllers\FuneralController;
use Illuminate\Support\Facades\Route;

Route::get('/', [FuneralController::class, 'index'])->name('funeral.index');
Route::post('/calculate', [FuneralController::class, 'store'])->name('funeral.store');
