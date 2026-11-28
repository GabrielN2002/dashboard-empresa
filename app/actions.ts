"use server";

import { db } from "@/db";
import { clientDetails, sentShipments, type RowDraft } from "@/db/schema";
import { eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

type Client = typeof clientDetails.$inferSelect;
type Shipment = typeof sentShipments.$inferSelect;

function nullableText(value: unknown) {
	return value === null || typeof value === "string";
}

function isForeignKeyError(error: unknown): boolean {
	if (!(error instanceof Error)) return false;
	if ("extendedCode" in error && error.extendedCode === "SQLITE_CONSTRAINT_FOREIGNKEY") return true;
	return isForeignKeyError(error.cause);
}

async function persist(write: () => Promise<string | null>, foreignKeyMessage?: string) {
	try {
		const error = await write();
		if (error) return error;
	} catch (error) {
		if (foreignKeyMessage && isForeignKeyError(error)) return foreignKeyMessage;
		console.error("Database write failed", error);
		return "No se pudieron guardar los cambios. Inténtalo de nuevo.";
	}
	revalidatePath("/dashboard");
	return null;
}

export async function saveClient(draft: RowDraft<Client>, adding: boolean) {
	if (!draft || typeof adding !== "boolean" || typeof draft.id !== "string")
		return "Escribe un ID de cliente.";
	const id = adding ? draft.id.trim() : draft.id;
	if (adding && !id) return "Escribe un ID de cliente.";
	const { nombre, apellido, direccion, email, telefono, trabajo } = draft;
	const values = { nombre, apellido, direccion, email, telefono, trabajo };
	if (!Object.values(values).every(nullableText)) return "Revisa los datos del cliente.";

	return persist(async () => {
		if (adding) {
			const inserted = await db
				.insert(clientDetails)
				.values({ id, ...values })
				.onConflictDoNothing({ target: clientDetails.id })
				.returning({ id: clientDetails.id });
			return inserted.length ? null : "Ya existe un cliente con ese ID.";
		}
		const updated = await db
			.update(clientDetails)
			.set(values)
			.where(eq(clientDetails.id, id))
			.returning({ id: clientDetails.id });
		return updated.length ? null : "El cliente ya no existe.";
	});
}

export async function saveShipment(draft: RowDraft<Shipment>, adding: boolean) {
	if (!draft || typeof adding !== "boolean") return "Revisa los datos del envío.";
	const { id, mercancia, vendedor, fechaVenta, precio, idCliente } = draft;
	if (![mercancia, vendedor, fechaVenta, idCliente].every(nullableText))
		return "Revisa los datos del envío.";
	if (precio !== null && !Number.isSafeInteger(precio))
		return "El precio debe ser un número entero.";
	const values = { mercancia, vendedor, fechaVenta, precio, idCliente };

	return persist(async () => {
		if (adding) {
			await db.insert(sentShipments).values(values);
			return null;
		}
		if (typeof id !== "number" || !Number.isSafeInteger(id)) return "El ID del envío no es válido.";
		const updated = await db
			.update(sentShipments)
			.set(values)
			.where(eq(sentShipments.id, id))
			.returning({ id: sentShipments.id });
		return updated.length ? null : "El envío ya no existe.";
	}, "El cliente seleccionado ya no existe. Selecciona otro cliente.");
}

export async function deleteClients(ids: string[]) {
	if (!Array.isArray(ids) || !ids.length || !ids.every((id) => typeof id === "string"))
		return "Selecciona los clientes que deseas eliminar.";
	return persist(async () => {
		await db.delete(clientDetails).where(inArray(clientDetails.id, ids));
		return null;
	}, "Hay envíos vinculados a uno de los clientes seleccionados. Reasigna o desvincula esos envíos antes de eliminar el cliente.");
}

export async function deleteShipments(ids: number[]) {
	if (!Array.isArray(ids) || !ids.length || !ids.every(Number.isSafeInteger))
		return "Selecciona los envíos que deseas eliminar.";
	return persist(async () => {
		await db.delete(sentShipments).where(inArray(sentShipments.id, ids));
		return null;
	});
}

export async function userLogin(username: string, password: string) {
	const cookieStore = await cookies();
	const session = {
		username: username,
		password: password,
		loggedIn: true,
	};
	cookieStore.set("session", JSON.stringify(session), {
		httpOnly: true,
		maxAge: 60 * 60 * 24 * 7, // 1 week in seconds
		path: "/",
	});
}

export async function userLogout() {
	const cookieStore = await cookies();
	const session = {
		username: "",
		password: "",
		loggedIn: false,
	};
	cookieStore.set("session", JSON.stringify(session), {
		httpOnly: true,
		maxAge: 60 * 60 * 24 * 7, // 1 week in seconds
		path: "/",
	});
	redirect("/");
}

export async function getSession() {
	const cookie = (await cookies()).get("session");
	let session = { username: "", password: "", loggedIn: false };

	if (cookie) {
		try {
			session = JSON.parse(cookie.value);
		} catch {
			// Treat a malformed cookie as signed out.
		}
	}
	return session;
}

export async function editUser(username: string, password: string) {
	const cookieStore = await cookies();
	const session = {
		username: username,
		password: password,
		loggedIn: true,
	};
	cookieStore.set("session", JSON.stringify(session), {
		httpOnly: true,
		maxAge: 60 * 60 * 24 * 7, // 1 week in seconds
		path: "/",
	});
}
