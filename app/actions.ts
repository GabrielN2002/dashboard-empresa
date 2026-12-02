"use server"; // Declara que las funciones exportadas de este archivo se ejecutan en el servidor.

import { db } from "@/db"; // Conexión a la base de datos del proyecto.
import { clientDetails, sentShipments, type RowDraft } from "@/db/schema"; // Tablas de clientes y envíos, y tipo del borrador que recibe cada acción de guardado.
import { eq, inArray } from "drizzle-orm"; // eq compara un ID e inArray busca cualquiera de los IDs seleccionados.
import { revalidatePath } from "next/cache"; // Permite que el panel vuelva a mostrar los datos después de una escritura exitosa.
import { cookies } from "next/headers"; // Da acceso a las cookies de la solicitud y permite actualizarlas en la respuesta.
import { redirect } from "next/navigation"; // Envía al usuario a otra ruta después de cerrar la sesión.

type Client = typeof clientDetails.$inferSelect; // Tipo de una fila de clientes, deducido del esquema de Drizzle.
type Shipment = typeof sentShipments.$inferSelect; // Tipo de una fila de mercancía transportada, deducido del esquema.

// Comprueba los campos de texto que pueden quedar sin valor en la base de datos.
function nullableText(value: unknown) {
	return value === null || typeof value === "string"; // Acepta una cadena, incluso vacía, o null.
}

// Busca una infracción de clave foránea tanto en el error recibido como en sus causas.
function isForeignKeyError(error: unknown): boolean {
	if (!(error instanceof Error)) return false; // Termina la búsqueda si ya no hay un objeto Error que examinar.
	if ("extendedCode" in error && error.extendedCode === "SQLITE_CONSTRAINT_FOREIGNKEY") return true; // Reconoce el código específico que emite SQLite cuando se rompe una relación entre tablas.
	return isForeignKeyError(error.cause); // Revisa el error original si otra capa lo envolvió en una excepción.
}

// Ejecuta una escritura y devuelve null si tuvo éxito o un mensaje que el formulario puede mostrar.
async function persist(write: () => Promise<string | null>, foreignKeyMessage?: string) {
	try {
		const error = await write(); // Espera el resultado de la operación que proporcionó la acción de guardado o eliminación.
		if (error) return error; // Devuelve de inmediato un error previsto, como un ID duplicado o un registro inexistente.
	} catch (error) {
		// Si la relación entre tablas impide la operación, usa el mensaje específico de la acción.
		if (foreignKeyMessage && isForeignKeyError(error)) return foreignKeyMessage;
		console.error("Database write failed", error); // Registra los detalles del fallo inesperado en la consola del servidor.
		return "No se pudieron guardar los cambios. Inténtalo de nuevo."; // Entrega al formulario un mensaje breve sobre el fallo.
	}
	revalidatePath("/dashboard"); // Revalida el panel para que sus tablas reflejen los cambios guardados.
	return null; // Indica al formulario que la operación terminó con éxito.
}

// Crea un cliente cuando adding es true o actualiza los datos del cliente identificado por draft.id.
export async function saveClient(draft: RowDraft<Client>, adding: boolean) {
	// Comprueba que haya un borrador, que el modo sea booleano y que el ID sea texto.
	if (!draft || typeof adding !== "boolean" || typeof draft.id !== "string")
		return "Escribe un ID de cliente.";
	const id = adding ? draft.id.trim() : draft.id; // Al crear un cliente, quita los espacios de los extremos del ID. Al editar, conserva la clave existente.
	if (adding && !id) return "Escribe un ID de cliente."; // Rechaza un ID nuevo vacío o compuesto solo por espacios.
	// Extrae los seis campos editables del cliente.
	const { nombre, apellido, direccion, email, telefono, trabajo } = draft;
	const values = { nombre, apellido, direccion, email, telefono, trabajo }; // Agrupa los campos editables para validarlos y escribirlos en la tabla.
	// Comprueba que cada campo editable contenga texto o null antes de consultar la base de datos.
	if (!Object.values(values).every(nullableText)) return "Revisa los datos del cliente.";

	// Delega en persist el manejo de errores y la actualización del panel.
	return persist(async () => {
		if (adding) { // El modo de alta utiliza una inserción.
			// Solicita el ID insertado para distinguir un alta exitosa de un ID duplicado.
			const inserted = await db
				.insert(clientDetails) // Elige la tabla de clientes.
				.values({ id, ...values }) // Incluye el ID y los datos del formulario.
				.onConflictDoNothing({ target: clientDetails.id }) // Si la clave ya existe, conserva el cliente anterior y omite la inserción.
				.returning({ id: clientDetails.id }); // Devuelve el ID de la fila que se llegó a insertar.
			return inserted.length ? null : "Ya existe un cliente con ese ID."; // Si se omitió la inserción, informa del duplicado.
		}
		// En modo de edición, comprueba el resultado aunque el cliente haya desaparecido desde que se abrió el formulario.
		const updated = await db
			.update(clientDetails) // Actualiza la tabla de clientes.
			.set(values) // Escribe solo los campos editables.
			.where(eq(clientDetails.id, id)) // Limita el cambio al ID del cliente del borrador.
			.returning({ id: clientDetails.id }); // Recupera el ID si la actualización encontró al cliente.
		return updated.length ? null : "El cliente ya no existe."; // Avisa si ninguna fila coincidió con ese ID.
	});
}

// Guarda un envío nuevo o actualiza uno existente según el valor de adding.
export async function saveShipment(draft: RowDraft<Shipment>, adding: boolean) {
	if (!draft || typeof adding !== "boolean") return "Revisa los datos del envío."; // Comprueba que haya datos y que el modo de guardado sea booleano.
	const { id, mercancia, vendedor, fechaVenta, precio, idCliente } = draft; // Separa el identificador de los datos de mercancía, venta y cliente.
	// Los campos de texto, incluido el ID del cliente asociado, admiten una cadena o null.
	if (![mercancia, vendedor, fechaVenta, idCliente].every(nullableText))
		return "Revisa los datos del envío.";
	// Cuando se proporciona un precio, exige un entero que JavaScript pueda representar con exactitud.
	if (precio !== null && !Number.isSafeInteger(precio))
		return "El precio debe ser un número entero.";
	const values = { mercancia, vendedor, fechaVenta, precio, idCliente }; // Reúne los campos del envío que se pueden insertar o modificar.

	// El segundo argumento de persist explica qué hacer si el cliente elegido ya no existe.
	return persist(async () => {
		if (adding) { // Al añadir, la base de datos genera el ID del envío.
			await db.insert(sentShipments).values(values); // Inserta los datos de mercancía y venta con su cliente asociado, si lo hay.
			return null; // Comunica a persist que se completó la inserción.
		}
		// Para editar un envío existente, su ID debe ser numérico y un entero seguro.
		if (typeof id !== "number" || !Number.isSafeInteger(id)) return "El ID del envío no es válido.";
		// Actualiza el envío e identifica si la fila todavía existe.
		const updated = await db
			.update(sentShipments) // Elige la tabla de mercancía transportada.
			.set(values) // Aplica los valores recibidos en el formulario.
			.where(eq(sentShipments.id, id)) // Restringe la escritura al envío con este ID.
			.returning({ id: sentShipments.id }); // Obtiene el ID de la fila actualizada.
		return updated.length ? null : "El envío ya no existe."; // Informa si ya no existe el envío que se intentó editar.
	}, "El cliente seleccionado ya no existe. Selecciona otro cliente.");
}

// Elimina los clientes seleccionados por sus IDs de texto.
export async function deleteClients(ids: string[]) {
	// Requiere una lista no vacía en la que todos los IDs sean cadenas.
	if (!Array.isArray(ids) || !ids.length || !ids.every((id) => typeof id === "string"))
		return "Selecciona los clientes que deseas eliminar.";
	// Si algún envío sigue vinculado a uno de estos clientes, persist devuelve el mensaje del segundo argumento.
	return persist(async () => {
		await db.delete(clientDetails).where(inArray(clientDetails.id, ids)); // Elimina las filas de clientes cuyos IDs aparecen en la lista.
		return null; // Indica que la sentencia terminó sin error.
	}, "Hay envíos vinculados a uno de los clientes seleccionados. Reasigna o desvincula esos envíos antes de eliminar el cliente.");
}

// Elimina los envíos seleccionados por sus IDs numéricos.
export async function deleteShipments(ids: number[]) {
	// Comprueba que la lista contenga al menos un ID y que todos sean enteros seguros.
	if (!Array.isArray(ids) || !ids.length || !ids.every(Number.isSafeInteger))
		return "Selecciona los envíos que deseas eliminar.";
	// Usa el mismo manejo de errores y revalidación que las demás escrituras.
	return persist(async () => {
		await db.delete(sentShipments).where(inArray(sentShipments.id, ids)); // Borra en una sola consulta los envíos cuyos IDs figuran en la selección.
		return null; // Indica que la sentencia terminó sin error.
	});
}

// Inicia la sesión de demostración con los datos que recibe del formulario.
export async function userLogin(username: string, password: string) {
	const cookieStore = await cookies(); // Obtiene el almacén de cookies de esta solicitud.
	// Prepara los datos que se guardarán en la cookie de sesión.
	const session = {
		username: username, // Nombre que escribió el usuario.
		password: password, // Contraseña recibida del formulario.
		loggedIn: true, // Marca la sesión como iniciada.
	};
	// Convierte la sesión a texto JSON y la escribe en la cookie llamada «session».
	cookieStore.set("session", JSON.stringify(session), {
		httpOnly: true, // Impide que JavaScript de la página lea la cookie mediante document.cookie.
		maxAge: 60 * 60 * 24 * 7, // Siete días de vigencia, expresados en segundos.
		path: "/", // La cookie se envía en las solicitudes de todas las rutas de la aplicación.
	});
}

// Cierra la sesión reemplazando el contenido de la cookie por los valores de una sesión inactiva.
export async function userLogout() {
	const cookieStore = await cookies(); // Accede a las cookies para sobrescribir la sesión actual.
	// Prepara los valores de salida que leerán el perfil y la barra de navegación.
	const session = {
		username: "", // Deja vacío el nombre de usuario.
		password: "", // Vacía la contraseña de la sesión.
		loggedIn: false, // Marca al usuario como desconectado.
	};
	// Guarda el estado de sesión cerrada bajo el mismo nombre de cookie.
	cookieStore.set("session", JSON.stringify(session), {
		httpOnly: true, // Restringe la lectura de esta cookie desde JavaScript de la página.
		maxAge: 60 * 60 * 24 * 7, // Siete días de vigencia, expresados en segundos.
		path: "/", // Aplica el estado de sesión cerrada a todas las rutas.
	});
	redirect("/"); // Regresa a la página de inicio después de actualizar la cookie.
}

// Lee la sesión de la solicitud para que los componentes puedan consultar sus datos.
export async function getSession() {
	const cookie = (await cookies()).get("session"); // Busca la cookie por el mismo nombre que usan las acciones de sesión.
	let session = { username: "", password: "", loggedIn: false }; // Estado inicial para cuando falta la cookie o falla la lectura del JSON.

	if (cookie) { // Intenta interpretar el contenido solo si existe la cookie.
		try {
			session = JSON.parse(cookie.value); // Convierte el texto JSON en el valor que se devolverá a los componentes.
		} catch {
			// Si el texto no es JSON válido, se conserva la sesión inactiva inicial.
		}
	}
	return session; // Entrega el valor leído o la sesión inactiva de reserva.
}

// Reemplaza los datos de la sesión con el nombre y la contraseña recibidos.
export async function editUser(username: string, password: string) {
	const cookieStore = await cookies(); // Obtiene acceso a las cookies de la solicitud.
	// Prepara el nuevo contenido de la sesión.
	const session = {
		username: username, // Asigna el nombre recibido.
		password: password, // Asigna la contraseña recibida.
		loggedIn: true, // Mantiene el estado de sesión iniciada al escribir los datos.
	};
	// Sobrescribe la cookie con los datos actualizados en formato JSON.
	cookieStore.set("session", JSON.stringify(session), {
		httpOnly: true, // Impide que los scripts de la página lean la cookie mediante document.cookie.
		maxAge: 60 * 60 * 24 * 7, // Siete días de vigencia, expresados en segundos.
		path: "/", // Hace que los nuevos datos de sesión se apliquen a todas las rutas.
	});
}
