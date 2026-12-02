import { AnySQLiteColumn, sqliteTable } from "drizzle-orm/sqlite-core"; // sqliteTable define las tablas y AnySQLiteColumn describe el tipo de la columna referenciada.

// Define la tabla de clientes. Cada fila representa a un cliente y sus datos de contacto pueden quedar en null.
export const clientDetails = sqliteTable("datosDelCliente", (t) => ({
	id: t.text().primaryKey(), // Clave primaria de texto que el usuario introduce al crear el cliente.
	nombre: t.text(), // Nombre del cliente.
	apellido: t.text(), // Apellido del cliente.
	direccion: t.text(), // Dirección de contacto.
	email: t.text(), // Correo electrónico de contacto.
	telefono: t.text(), // Número de teléfono como texto para conservar su formato.
	trabajo: t.text(), // Ocupación que se muestra en el formulario del cliente.
}));

// Define los envíos de mercancía. Un cliente puede estar asociado a varios envíos.
export const sentShipments = sqliteTable("mercanciaTransportada", (t) => ({
	id: t.integer().primaryKey({ autoIncrement: true }), // SQLite asigna un ID entero al insertar un envío nuevo.
	mercancia: t.text(), // Descripción de la mercancía transportada.
	vendedor: t.text(), // Nombre del vendedor asociado a la venta.
	fechaVenta: t.text(), // Fecha de la venta guardada como texto.
	precio: t.integer(), // Precio de la venta en números enteros.
	idCliente: t.text().references((): AnySQLiteColumn => clientDetails.id), // Clave foránea que vincula el envío con un cliente. Admite null si está sin asignar.
}));

// Tipo que usan los formularios de clientes y envíos mientras se edita una fila.
// Omit conserva los demás campos. El ID se vuelve opcional y mantiene su tipo original para que un envío nuevo pueda esperar el ID de SQLite.
export type RowDraft<Row extends { id: string | number }> = Omit<Row, "id"> & { id?: Row["id"] };
