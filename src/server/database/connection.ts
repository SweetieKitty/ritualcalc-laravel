import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

let dbInstance: DatabaseSync | null = null;

export function getDatabasePath(): string {
  const customPath = process.env.RITUALCALC_DB_PATH;
  if (customPath && customPath.trim().length > 0) {
    return customPath;
  }
  return path.resolve(process.cwd(), 'data', 'ritualcalc.sqlite');
}

export function getDatabase(): DatabaseSync {
  if (dbInstance) {
    return dbInstance;
  }

  const dbPath = getDatabasePath();
  if (dbPath !== ':memory:') {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');
  dbInstance = db;
  return db;
}

export function resetDatabaseForTests(customDb?: DatabaseSync): void {
  if (dbInstance && dbInstance !== customDb) {
    try {
      dbInstance.close();
    } catch {
      return;
    }
  }
  dbInstance = customDb ?? null;
}
