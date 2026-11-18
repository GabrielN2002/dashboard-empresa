import { AnySQLiteColumn, sqliteTable } from "drizzle-orm/sqlite-core";

export const usersDetails = sqliteTable("datosDelCliente", (t) => ({
	id: t.text().primaryKey(),
	nombre: t.text(),
	apellido: t.text(),
	direccion: t.text(),
	email: t.text(),
	telefono: t.text(),
	trabajo: t.text(),
}));

export const sentShipments = sqliteTable("mercanciaTransportada", (t) => ({
	id: t.integer().primaryKey({ autoIncrement: true }),
	mercancia: t.text(),
	vendedor: t.text(),
	fechaVenta: t.text(),
	precio: t.integer(),
	idCliente: t.text().references((): AnySQLiteColumn => usersDetails.id),
}));
