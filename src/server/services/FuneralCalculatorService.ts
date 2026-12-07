import type { DatabaseSync } from 'node:sqlite';
import {
  buildReceiptNote,
  calculateEstimate,
  normalizeSelectedExtras,
} from '../../shared/funeralPricing.ts';
import type {
  CalculateFuneralInput,
  CoffinMaterial,
  ExtraOptionKey,
  FuneralClientPerson,
  FuneralOrderRecord,
  FuneralOrderWithBreakdown,
} from '../../shared/funeralTypes.ts';

export { calculateEstimate, buildReceiptNote };

interface DbFuneralOrderRow {
  id: number;
  client_name: string;
  client_age: number;
  clients_json: string;
  coffin_material: CoffinMaterial;
  has_orchestra: number;
  winter_digging: number;
  selected_options_json: string;
  quantity: number;
  coffin_cost: number;
  options_cost: number;
  discount_amount: number;
  discount_reason: string;
  total_cost: number;
  receipt_note: string;
  created_at: string;
}

function safeParseJsonArray<T>(raw: string | undefined, fallback: T[]): T[] {
  if (!raw) {
    return fallback;
  }
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

export class FuneralCalculatorService {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
  }

  public createOrder(input: CalculateFuneralInput): FuneralOrderWithBreakdown {
    const normalizedExtras = normalizeSelectedExtras(input);
    const breakdown = calculateEstimate({
      ...input,
      selectedExtras: normalizedExtras,
    });

    const totalCoffinCost = breakdown.coffinUnitCost * input.quantity;
    const totalOptionsCost =
      (breakdown.unitSubtotal - breakdown.coffinUnitCost) * input.quantity;

    const summaryClientName = input.clients
      .map((person) => person.name)
      .join(', ');
    const primaryClientAge = input.clients[0]?.age ?? 60;

    const insertStmt = this.db.prepare(`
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
        receipt_note
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = insertStmt.run(
      summaryClientName,
      primaryClientAge,
      JSON.stringify(input.clients),
      input.coffinMaterial,
      normalizedExtras.includes('orchestra') ? 1 : 0,
      normalizedExtras.includes('winterDigging') ? 1 : 0,
      JSON.stringify(normalizedExtras),
      input.quantity,
      totalCoffinCost,
      totalOptionsCost,
      breakdown.totalDiscountAmount,
      breakdown.discountReason,
      breakdown.totalCost,
      breakdown.receiptNote,
    );

    const insertedId = Number(result.lastInsertRowid);
    const createdRow = this.db
      .prepare('SELECT * FROM funeral_orders WHERE id = ?')
      .get(insertedId) as unknown as DbFuneralOrderRow;

    const mapped = this.mapRow(createdRow);
    return {
      ...mapped,
      breakdown,
    };
  }

  public getRecentOrders(limit = 10): FuneralOrderRecord[] {
    const safeLimit = Math.max(1, Math.min(50, Math.floor(limit)));
    const rows = this.db
      .prepare('SELECT * FROM funeral_orders ORDER BY id DESC LIMIT ?')
      .all(safeLimit) as unknown as DbFuneralOrderRow[];

    return rows.map((row) => this.mapRow(row));
  }

  public getStats(): { totalOrdersCount: number; averageCheck: number } {
    const row = this.db
      .prepare(
        'SELECT COUNT(*) as totalOrdersCount, COALESCE(ROUND(AVG(total_cost)), 0) as averageCheck FROM funeral_orders',
      )
      .get() as unknown as {
      totalOrdersCount: number;
      averageCheck: number;
    };

    return {
      totalOrdersCount: Number(row?.totalOrdersCount ?? 0),
      averageCheck: Number(row?.averageCheck ?? 0),
    };
  }

  public attachBreakdown(record: FuneralOrderRecord): FuneralOrderWithBreakdown {
    const breakdown = calculateEstimate({
      clients: record.clients,
      coffinMaterial: record.coffinMaterial,
      hasOrchestra: record.hasOrchestra,
      winterDigging: record.winterDigging,
      selectedExtras: record.selectedExtras,
      quantity: record.quantity,
    });
    return {
      ...record,
      breakdown,
    };
  }

  private mapRow(row: DbFuneralOrderRow): FuneralOrderRecord {
    const parsedClients = safeParseJsonArray<FuneralClientPerson>(
      row.clients_json,
      [],
    );
    const clients =
      parsedClients.length > 0
        ? parsedClients
        : [{ name: row.client_name, age: Number(row.client_age) }];

    const parsedExtras = safeParseJsonArray<ExtraOptionKey>(
      row.selected_options_json,
      [],
    );
    const selectedExtras = normalizeSelectedExtras({
      hasOrchestra: Boolean(row.has_orchestra),
      winterDigging: Boolean(row.winter_digging),
      selectedExtras: parsedExtras,
    });

    return {
      id: Number(row.id),
      clientName: row.client_name,
      clientAge: Number(row.client_age),
      clients,
      coffinMaterial: row.coffin_material,
      hasOrchestra: selectedExtras.includes('orchestra'),
      winterDigging: selectedExtras.includes('winterDigging'),
      selectedExtras,
      quantity: Number(row.quantity),
      coffinCost: Number(row.coffin_cost),
      optionsCost: Number(row.options_cost),
      discountAmount: Number(row.discount_amount),
      discountReason: row.discount_reason,
      totalCost: Number(row.total_cost),
      receiptNote: row.receipt_note,
      createdAt: row.created_at,
    };
  }
}
