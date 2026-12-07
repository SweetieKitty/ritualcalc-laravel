<?php

namespace App\Http\Controllers;

use App\Http\Requests\CalculateFuneralRequest;
use App\Models\FuneralOrder;
use App\Services\FuneralCalculatorService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class FuneralController extends Controller
{
    public function __construct(
        private readonly FuneralCalculatorService $calculatorService
    ) {
    }

    public function index(Request $request): View
    {
        $orders = $this->calculatorService->getRecentOrders(10);
        $stats = $this->calculatorService->getStats();

        $selectedOrderId = $request->integer('order');
        $selectedOrder = null;

        if ($selectedOrderId > 0) {
            $selectedOrder = FuneralOrder::find($selectedOrderId);
        }

        if ($selectedOrder === null && session()->has('created_order_id')) {
            $selectedOrder = FuneralOrder::find((int) session('created_order_id'));
        }

        if ($selectedOrder === null && $orders->isNotEmpty()) {
            $selectedOrder = $orders->first();
        }

        $activeReceipt = $selectedOrder !== null
            ? $this->calculatorService->attachBreakdown($selectedOrder)
            : null;

        return view('funeral.index', [
            'orders' => $orders,
            'stats' => $stats,
            'activeReceipt' => $activeReceipt,
            'isNewlyCreated' => session()->has('created_order_id'),
            'coffinCatalog' => $this->calculatorService->getCoffinCatalog(),
            'extrasCatalog' => $this->calculatorService->getExtrasCatalog(),
            'baseDiggingCost' => FuneralCalculatorService::BASE_DIGGING_COST,
        ]);
    }

    public function store(CalculateFuneralRequest $request): RedirectResponse
    {
        $order = $this->calculatorService->createOrder($request->normalizedPayload());

        return redirect()
            ->route('funeral.index', ['order' => $order->id])
            ->with('created_order_id', $order->id);
    }
}
