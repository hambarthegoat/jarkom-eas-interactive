import initSqlJs, { Database } from 'sql.js';

let dbPromise: Promise<Database> | null = null;

export async function initDatabase(): Promise<Database> {
  if (dbPromise) {
    return dbPromise;
  }

  dbPromise = (async () => {
    try {
      // Load SQL.js with WASM - use proper browser-compatible configuration
      const SQL = await initSqlJs({
        locateFile: (file) => {
          if (file.endsWith('.wasm')) {
            return '/sql-wasm.wasm';
          }
          return file;
        }
      });

      // Fetch the database file
      const response = await fetch('/quiz.db');
      if (!response.ok) {
        throw new Error('Failed to load quiz database');
      }
      
      const buffer = await response.arrayBuffer();
      const db = new SQL.Database(new Uint8Array(buffer));

      return db;
    } catch (error) {
      console.error('Error initializing database:', error);
      throw error;
    }
  })();

  return dbPromise;
}

export async function getDatabase(): Promise<Database> {
  if (!dbPromise) {
    return initDatabase();
  }
  return dbPromise;
}
