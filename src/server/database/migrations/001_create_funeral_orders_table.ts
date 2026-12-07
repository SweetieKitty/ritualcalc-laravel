import type { DatabaseSync } from 'node:sqlite';

interface SeedOrderRow {
  clientName: string;
  clientAge: number;
  clientsJson: string;
  coffinMaterial: 'pine' | 'oak' | 'cardboard' | 'carpet' | 'black_bag' | 'glass';
  hasOrchestra: number;
  winterDigging: number;
  selectedOptionsJson: string;
  quantity: number;
  coffinCost: number;
  optionsCost: number;
  discountAmount: number;
  discountReason: string;
  totalCost: number;
  receiptNote: string;
  createdAt: string;
}

const INITIAL_SEED_ORDERS: SeedOrderRow[] = [
  {
    clientName: 'Пан Петро К.',
    clientAge: 78,
    clientsJson: JSON.stringify([{ name: 'Пан Петро К.', age: 78 }]),
    coffinMaterial: 'oak',
    hasOrchestra: 1,
    winterDigging: 1,
    selectedOptionsJson: JSON.stringify(['orchestra', 'winterDigging']),
    quantity: 1,
    coffinCost: 14000,
    optionsCost: 11500,
    discountAmount: 2550,
    discountReason: 'Знижка за поважний вік 70+ (−10%)',
    totalCost: 22950,
    receiptNote: 'З такими запитами дешевше просто розвіяти над Дніпром',
    createdAt: '2026-12-01 09:15:00',
  },
  {
    clientName: 'Галина Іванівна',
    clientAge: 84,
    clientsJson: JSON.stringify([{ name: 'Галина Іванівна', age: 84 }]),
    coffinMaterial: 'carpet',
    hasOrchestra: 0,
    winterDigging: 1,
    selectedOptionsJson: JSON.stringify(['winterDigging', 'mourners']),
    quantity: 1,
    coffinCost: 1200,
    optionsCost: 7800,
    discountAmount: 900,
    discountReason: 'Знижка за поважний вік 70+ (−10%)',
    totalCost: 8100,
    receiptNote: 'Килим зі стіни нарешті знадобився — навіть міль розчулилась',
    createdAt: '2026-12-01 10:02:00',
  },
  {
    clientName: 'Тарас «Програміст»',
    clientAge: 34,
    clientsJson: JSON.stringify([{ name: 'Тарас «Програміст»', age: 34 }]),
    coffinMaterial: 'cardboard',
    hasOrchestra: 1,
    winterDigging: 0,
    selectedOptionsJson: JSON.stringify(['orchestra', 'soberDiggers', 'vipPlot']),
    quantity: 1,
    coffinCost: 250,
    optionsCost: 12850,
    discountAmount: 0,
    discountReason: 'Без пільг',
    totalCost: 13100,
    receiptNote: 'З такими запитами дешевше просто розвіяти над Дніпром',
    createdAt: '2026-12-01 11:20:00',
  },
  {
    clientName: 'Оксана, Кум Валера',
    clientAge: 62,
    clientsJson: JSON.stringify([
      { name: 'Оксана', age: 62 },
      { name: 'Кум Валера', age: 59 },
    ]),
    coffinMaterial: 'black_bag',
    hasOrchestra: 0,
    winterDigging: 0,
    selectedOptionsJson: JSON.stringify(['catering']),
    quantity: 2,
    coffinCost: 170,
    optionsCost: 10200,
    discountAmount: 1556,
    discountReason: 'Знижка за «опт» (−15%)',
    totalCost: 8814,
    receiptNote: 'За таке олівʼє родичі пробачать усе, навіть відсутність спадку',
    createdAt: '2026-12-01 12:40:00',
  },
  {
    clientName: 'Віктор Семенович, Пані Леся',
    clientAge: 91,
    clientsJson: JSON.stringify([
      { name: 'Віктор Семенович', age: 91 },
      { name: 'Пані Леся', age: 88 },
    ]),
    coffinMaterial: 'oak',
    hasOrchestra: 1,
    winterDigging: 0,
    selectedOptionsJson: JSON.stringify(['orchestra']),
    quantity: 2,
    coffinCost: 28000,
    optionsCost: 15400,
    discountAmount: 10199,
    discountReason: 'Знижка за «опт» (−15%) + за поважний вік 70+ (−10%)',
    totalCost: 33201,
    receiptNote: 'З такими запитами дешевше просто розвіяти над Дніпром',
    createdAt: '2026-12-01 13:55:00',
  },
];

const CREATE_TARGET_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS funeral_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_name TEXT NOT NULL,
    client_age INTEGER NOT NULL CHECK (client_age >= 18 AND client_age <= 100),
    clients_json TEXT NOT NULL DEFAULT '[]',
    coffin_material TEXT NOT NULL CHECK (coffin_material IN ('pine', 'oak', 'cardboard', 'carpet', 'black_bag', 'glass')),
    has_orchestra INTEGER NOT NULL DEFAULT 0 CHECK (has_orchestra IN (0, 1)),
    winter_digging INTEGER NOT NULL DEFAULT 0 CHECK (winter_digging IN (0, 1)),
    selected_options_json TEXT NOT NULL DEFAULT '[]',
    quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity >= 1 AND quantity <= 10),
    coffin_cost INTEGER NOT NULL,
    options_cost INTEGER NOT NULL,
    discount_amount INTEGER NOT NULL DEFAULT 0,
    discount_reason TEXT NOT NULL,
    total_cost INTEGER NOT NULL,
    receipt_note TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`;

function upgradeExistingTableIfNeeded(db: DatabaseSync): void {
  const tableMeta = db
    .prepare(
      "SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'funeral_orders'",
    )
    .get() as { sql?: string } | undefined;

  if (!tableMeta?.sql) {
    return;
  }

  const columns = db
    .prepare('PRAGMA table_info(funeral_orders)')
    .all() as Array<{ name: string }>;
  const hasClientsJson = columns.some((col) => col.name === 'clients_json');
  const hasSelectedOptionsJson = columns.some(
    (col) => col.name === 'selected_options_json',
  );
  const supportsExtendedMaterials = tableMeta.sql.includes("'black_bag'");

  if (hasClientsJson && hasSelectedOptionsJson && supportsExtendedMaterials) {
    return;
  }

  db.exec('BEGIN TRANSACTION;');
  try {
    db.exec(`
      CREATE TABLE funeral_orders_migrated (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        client_name TEXT NOT NULL,
        client_age INTEGER NOT NULL CHECK (client_age >= 18 AND client_age <= 100),
        clients_json TEXT NOT NULL DEFAULT '[]',
        coffin_material TEXT NOT NULL CHECK (coffin_material IN ('pine', 'oak', 'cardboard', 'carpet', 'black_bag', 'glass')),
        has_orchestra INTEGER NOT NULL DEFAULT 0 CHECK (has_orchestra IN (0, 1)),
        winter_digging INTEGER NOT NULL DEFAULT 0 CHECK (winter_digging IN (0, 1)),
        selected_options_json TEXT NOT NULL DEFAULT '[]',
        quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity >= 1 AND quantity <= 10),
        coffin_cost INTEGER NOT NULL,
        options_cost INTEGER NOT NULL,
        discount_amount INTEGER NOT NULL DEFAULT 0,
        discount_reason TEXT NOT NULL,
        total_cost INTEGER NOT NULL,
        receipt_note TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `);

    const existingRows = db
      .prepare('SELECT * FROM funeral_orders ORDER BY id ASC')
      .all() as Array<Record<string, unknown>>;

    const insertMigrated = db.prepare(`
      INSERT INTO funeral_orders_migrated (
        id,
        client_name,
        client_age,
        clients_json,
        coffin_material,
        has_orchestra,
        winter_digging,
        selected_options_json,
        quantity,
        coffin_cost,
        options_cost,
        discount_amount,
        discount_reason,
        total_cost,
        receipt_note,
        created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const row of existingRows) {
      const qty = Number(row.quantity ?? 1);
      const baseName = String(row.client_name ?? 'Анонімний клієнт');
      const baseAge = Number(row.client_age ?? 60);
      const fallbackClients = Array.from({ length: Math.max(1, qty) }, (_, idx) => ({
        name: idx === 0 ? baseName : `Клієнт №${idx + 1}`,
        age: baseAge,
      }));
      const clientsJson =
        typeof row.clients_json === 'string' && row.clients_json !== '[]'
          ? row.clients_json
          : JSON.stringify(fallbackClients);

      const extras: string[] = [];
      if (Number(row.has_orchestra) === 1) extras.push('orchestra');
      if (Number(row.winter_digging) === 1) extras.push('winterDigging');
      const selectedOptionsJson =
        typeof row.selected_options_json === 'string' &&
        row.selected_options_json !== '[]'
          ? row.selected_options_json
          : JSON.stringify(extras);

      insertMigrated.run(
        Number(row.id),
        baseName,
        baseAge,
        clientsJson,
        String(row.coffin_material),
        Number(row.has_orchestra ?? 0),
        Number(row.winter_digging ?? 0),
        selectedOptionsJson,
        qty,
        Number(row.coffin_cost ?? 0),
        Number(row.options_cost ?? 0),
        Number(row.discount_amount ?? 0),
        String(row.discount_reason ?? 'Без пільг'),
        Number(row.total_cost ?? 0),
        String(row.receipt_note ?? ''),
        String(row.created_at ?? ''),
      );
    }

    db.exec('DROP TABLE funeral_orders;');
    db.exec('ALTER TABLE funeral_orders_migrated RENAME TO funeral_orders;');
    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }
}

export function runFuneralOrdersMigration(
  db: DatabaseSync,
  options: { seedIfEmpty?: boolean } = {},
): void {
  const { seedIfEmpty = true } = options;

  db.exec(CREATE_TARGET_TABLE_SQL);
  upgradeExistingTableIfNeeded(db);

  db.exec(`
    UPDATE funeral_orders
    SET selected_options_json = replace(replace(replace(replace(selected_options_json, 'graveWifi', 'soberDiggers'), 'plasticWreaths', 'soberDiggers'), 'clearHistory', 'vipPlot'), 'catWill', 'catering')
    WHERE selected_options_json LIKE '%graveWifi%'
       OR selected_options_json LIKE '%plasticWreaths%'
       OR selected_options_json LIKE '%clearHistory%'
       OR selected_options_json LIKE '%catWill%';
  `);

  if (!seedIfEmpty) {
    return;
  }

  const countRow = db
    .prepare('SELECT COUNT(*) as total FROM funeral_orders')
    .get() as { total: number } | undefined;

  if ((countRow?.total ?? 0) === 0) {
    const insertStmt = db.prepare(`
      INSERT INTO funeral_orders (
        client_name,
        client_age,
        clients_json,
        coffin_material,
        has_orchestra,
        winter_digging,
        selected_options_json,
        quantity,
        coffin_cost,
        options_cost,
        discount_amount,
        discount_reason,
        total_cost,
        receipt_note,
        created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const row of INITIAL_SEED_ORDERS) {
      insertStmt.run(
        row.clientName,
        row.clientAge,
        row.clientsJson,
        row.coffinMaterial,
        row.hasOrchestra,
        row.winterDigging,
        row.selectedOptionsJson,
        row.quantity,
        row.coffinCost,
        row.optionsCost,
        row.discountAmount,
        row.discountReason,
        row.totalCost,
        row.receiptNote,
        row.createdAt,
      );
    }
  }
}
