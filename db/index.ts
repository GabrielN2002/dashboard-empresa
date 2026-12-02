import { drizzle } from "drizzle-orm/libsql/sqlite3"; // Adaptador de Drizzle para acceder a SQLite mediante libSQL.

// DB_FILE_NAME indica qué base de datos abrir, por ejemplo «file:local.db» en el archivo .env.
// El signo ! indica a TypeScript que se da por definida la variable. La aplicación usa db para consultar y modificar las tablas.
export const db = drizzle(process.env.DB_FILE_NAME!);
