import { AnySQLiteColumn, sqliteTable } from "drizzle-orm/sqlite-core";

export const clientDetails = sqliteTable("datosDelCliente", (t) => ({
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
	idCliente: t.text().references((): AnySQLiteColumn => clientDetails.id),
}));

export type RowDraft<Row extends { id: string | number }> = Omit<Row, "id"> & { id?: Row["id"] };
