import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { runFuneralOrdersMigration } from '../database/migrations/001_create_funeral_orders_table.ts';
import { CalculateFuneralRequest } from '../requests/CalculateFuneralRequest.ts';
import { FuneralValidator } from '../validators/FuneralValidator.ts';
import {
  calculateEstimate,
  FuneralCalculatorService,
} from './FuneralCalculatorService.ts';

test('FuneralValidator rejects age outside 18..100 on any client holder and invalid materials', () => {
  const validator = new FuneralValidator();

  const tooYoungSingle = validator.validate(
    CalculateFuneralRequest.fromHttpBody({
      clients: [{ name: 'Юнак', age: 17 }],
      coffinMaterial: 'pine',
      quantity: 1,
    }).raw,
  );
  assert.equal(tooYoungSingle.valid, false);
  if (!tooYoungSingle.valid) {
    assert.ok(tooYoungSingle.errors.clients?.[0]?.age);
  }

  const invalidSecondClient = validator.validate(
    CalculateFuneralRequest.fromHttpBody({
      clients: [
        { name: 'Іван', age: 40 },
        { name: 'Петро', age: 105 },
      ],
      coffinMaterial: 'carpet',
      quantity: 2,
    }).raw,
  );
  assert.equal(invalidSecondClient.valid, false);
  if (!invalidSecondClient.valid) {
    assert.equal(invalidSecondClient.errors.clients?.[0], undefined);
    assert.ok(invalidSecondClient.errors.clients?.[1]?.age);
  }

  const invalidMaterial = validator.validate(
    CalculateFuneralRequest.fromHttpBody({
      age: 45,
      coffinMaterial: 'marble',
    }).raw,
  );
  assert.equal(invalidMaterial.valid, false);
  if (!invalidMaterial.valid) {
    assert.ok(invalidMaterial.errors.coffinMaterial);
  }
});

test('FuneralValidator accepts multi-client arrays and extended dark-humor materials & options', () => {
  const validator = new FuneralValidator();

  const multiResult = validator.validate(
    CalculateFuneralRequest.fromHttpBody({
      clients: [
        { name: '  Олег  ', age: '35' },
        { name: '', age: 82 },
      ],
      coffinMaterial: 'black_bag',
      selectedExtras: ['vipPlot', 'mourners'],
      quantity: 2,
    }).raw,
  );
  assert.equal(multiResult.valid, true);
  if (multiResult.valid) {
    assert.equal(multiResult.data.clients.length, 2);
    assert.equal(multiResult.data.clients[0].name, 'Олег');
    assert.equal(multiResult.data.clients[1].name, 'Клієнт №2');
    assert.equal(multiResult.data.clients[1].age, 82);
    assert.equal(multiResult.data.coffinMaterial, 'black_bag');
    assert.deepEqual(multiResult.data.selectedExtras, [
      'mourners',
      'vipPlot',
    ]);
  }
});

test('calculateEstimate computes options, wholesale discount, and per-client age discount', () => {
  const seniorOak = calculateEstimate({
    clients: [{ name: 'Пан Петро', age: 80 }],
    coffinMaterial: 'oak',
    hasOrchestra: true,
    winterDigging: true,
    selectedExtras: ['orchestra', 'winterDigging'],
    quantity: 1,
  });

  assert.equal(seniorOak.grossSubtotal, 25500);
  assert.equal(seniorOak.wholesaleDiscountAmount, 0);
  assert.equal(seniorOak.ageDiscountAmount, 2550);
  assert.equal(seniorOak.totalCost, 22950);
  assert.equal(
    seniorOak.receiptNote,
    'З такими запитами дешевше просто розвіяти над Дніпром',
  );

  const mixedWholesale = calculateEstimate({
    clients: [
      { name: 'Олег', age: 40 },
      { name: 'Баба Зіна', age: 81 },
    ],
    coffinMaterial: 'black_bag',
    hasOrchestra: false,
    winterDigging: false,
    selectedExtras: ['vipPlot'],
    quantity: 2,
  });

  assert.equal(mixedWholesale.grossSubtotal, 12970);
  assert.equal(mixedWholesale.wholesaleDiscountAmount, 1946);
  assert.equal(mixedWholesale.ageDiscountAmount, 551);
  assert.equal(mixedWholesale.eligibleAgeClientsCount, 1);
  assert.equal(mixedWholesale.totalCost, 10473);
});

test('Migration safely upgrades legacy funeral_orders schema without losing existing rows', () => {
  const db = new DatabaseSync(':memory:');
  db.exec(`
    CREATE TABLE funeral_orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_name TEXT NOT NULL,
      client_age INTEGER NOT NULL CHECK (client_age >= 18 AND client_age <= 100),
      coffin_material TEXT NOT NULL CHECK (coffin_material IN ('pine', 'oak', 'cardboard')),
      has_orchestra INTEGER NOT NULL DEFAULT 0,
      winter_digging INTEGER NOT NULL DEFAULT 0,
      quantity INTEGER NOT NULL DEFAULT 1,
      coffin_cost INTEGER NOT NULL,
      options_cost INTEGER NOT NULL,
      discount_amount INTEGER NOT NULL DEFAULT 0,
      discount_reason TEXT NOT NULL,
      total_cost INTEGER NOT NULL,
      receipt_note TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    INSERT INTO funeral_orders (
      client_name, client_age, coffin_material, has_orchestra, winter_digging,
      quantity, coffin_cost, options_cost, discount_amount, discount_reason,
      total_cost, receipt_note
    ) VALUES (
      'Старий Запис', 75, 'pine', 1, 0, 1, 4500, 7700, 1220, 'Знижка', 10980, 'Тест'
    );
  `);

  runFuneralOrdersMigration(db, { seedIfEmpty: true });
  const service = new FuneralCalculatorService(db);

  const created = service.createOrder({
    clients: [
      { name: 'Новий 1', age: 50 },
      { name: 'Новий 2', age: 85 },
    ],
    coffinMaterial: 'glass',
    hasOrchestra: false,
    winterDigging: false,
    selectedExtras: ['catering', 'soberDiggers'],
    quantity: 2,
  });

  assert.equal(created.clients.length, 2);
  assert.equal(created.coffinMaterial, 'glass');

  const recent = service.getRecentOrders(10);
  assert.equal(recent.length, 2);
  assert.equal(recent[1].clientName, 'Старий Запис');
  assert.deepEqual(recent[1].selectedExtras, ['orchestra']);

  db.close();
});
