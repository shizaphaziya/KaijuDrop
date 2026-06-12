import Database from 'better-sqlite3'; // Импортируем better-sqlite3

// Путь к локальному файлу базы данных
const sqlite = new Database('./kaijudrop.db');

export const db = sqlite; // Теперь экспортируем сам экземпляр better-sqlite3
