<?php

namespace App\Http\Requests;

use App\Services\FuneralCalculatorService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CalculateFuneralRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $quantity = (int) $this->input('quantity', 1);

        if (!$this->has('clients') && ($this->has('age') || $this->has('client_name'))) {
            $this->merge([
                'quantity' => $quantity > 0 ? $quantity : 1,
                'clients' => [
                    [
                        'name' => $this->input('client_name'),
                        'age' => $this->input('age'),
                    ],
                ],
            ]);
        }

        $extras = $this->input('extras', []);
        if (!is_array($extras)) {
            $extras = [];
        }
        if ($this->boolean('has_orchestra') && !in_array('orchestra', $extras, true)) {
            $extras[] = 'orchestra';
        }
        if ($this->boolean('winter_digging') && !in_array('winterDigging', $extras, true)) {
            $extras[] = 'winterDigging';
        }

        $this->merge([
            'extras' => array_values(array_unique($extras)),
        ]);
    }

    public function rules(): array
    {
        $quantity = max(1, min(10, (int) $this->input('quantity', 1)));

        return [
            'quantity' => ['required', 'integer', 'min:1', 'max:10'],
            'clients' => ['required', 'array', 'size:'.$quantity],
            'clients.*.name' => ['nullable', 'string', 'max:80'],
            'clients.*.age' => ['required', 'integer', 'min:18', 'max:100'],
            'coffin_material' => [
                'required',
                'string',
                Rule::in(FuneralCalculatorService::COFFIN_MATERIALS),
            ],
            'extras' => ['nullable', 'array'],
            'extras.*' => [
                'string',
                Rule::in(FuneralCalculatorService::EXTRA_OPTION_KEYS),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'quantity.required' => 'Вкажіть кількість місць.',
            'quantity.integer' => 'Кількість місць має бути цілим числом від 1 до 10.',
            'quantity.min' => 'Кількість місць має бути від 1 до 10.',
            'quantity.max' => 'Кількість місць має бути від 1 до 10.',
            'clients.required' => 'Додайте дані клієнтів.',
            'clients.size' => 'Кількість блоків клієнтів має відповідати кількості місць.',
            'clients.*.name.max' => 'Імʼя клієнта не може перевищувати 80 символів.',
            'clients.*.age.required' => 'Вкажіть цілий вік (від 18 до 100 років).',
            'clients.*.age.integer' => 'Вкажіть цілий вік (від 18 до 100 років).',
            'clients.*.age.min' => 'Вік клієнта має бути від 18 до 100 років.',
            'clients.*.age.max' => 'Вік клієнта має бути від 18 до 100 років.',
            'coffin_material.required' => 'Оберіть матеріал труни.',
            'coffin_material.in' => 'Оберіть доступний матеріал труни зі списку.',
            'extras.*.in' => 'Обрана невідома додаткова опція.',
        ];
    }

    public function normalizedPayload(): array
    {
        $validated = $this->validated();
        $rawClients = $validated['clients'];
        $totalSlots = count($rawClients);

        $clients = [];
        foreach (array_values($rawClients) as $index => $person) {
            $trimmedName = trim((string) ($person['name'] ?? ''));
            $fallbackName = $totalSlots === 1 ? 'Анонімний клієнт' : 'Клієнт №'.($index + 1);
            $clients[] = [
                'name' => $trimmedName !== '' ? $trimmedName : $fallbackName,
                'age' => (int) $person['age'],
            ];
        }

        return [
            'clients' => $clients,
            'coffin_material' => (string) $validated['coffin_material'],
            'extras' => array_values($validated['extras'] ?? []),
            'quantity' => (int) $validated['quantity'],
        ];
    }
}
