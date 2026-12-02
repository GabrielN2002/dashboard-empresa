"use client"; // Permite gestionar en el navegador la selección y edición de clientes.

import { createContext, useContext, type ReactNode } from "react"; // Crea y lee el contexto. ReactNode describe el contenido que recibe el proveedor.
import { saveClient, deleteClients } from "@/app/actions"; // Acciones del servidor que guardan o eliminan clientes.
import { useEditableRows } from "@/hooks/useEditableRows"; // Gestiona las filas seleccionadas, el borrador y las operaciones de edición.
import type { clientDetails } from "@/db/schema"; // Usa la definición de la tabla para obtener el tipo de sus filas.

// Drizzle deduce de las columnas de la tabla el tipo de un cliente leído de la base de datos.
export type ClientDetails = typeof clientDetails.$inferSelect;

// ReturnType toma el tipo que devuelve useEditableRows para clientes. Fuera del proveedor, el contexto vale null.
const ClientsContext = createContext<ReturnType<typeof useEditableRows<ClientDetails>> | null>(null);

// Recibe las filas de clientes del panel y los componentes hijos que podrán consultarlas.
export function ClientsProvider({ initialClients, children }: { initialClients: ClientDetails[]; children: ReactNode }) {
	// El hook usa la lista inicial y llama a esta función cada vez que se abre el formulario para añadir un cliente.
	const value = useEditableRows<ClientDetails>(initialClients, () => ({
		// El ID empieza como texto vacío para que el usuario lo escriba. Los demás campos empiezan sin valor.
		id: "", nombre: null, apellido: null, direccion: null, email: null, telefono: null, trabajo: null,
	}), saveClient, deleteClients); // El hook llama a estas acciones al guardar una fila o confirmar una eliminación.
	// La tabla y el menú reciben las mismas filas, selección y acciones a través de este contexto.
	return <ClientsContext.Provider value={value}>{children}</ClientsContext.Provider>;
}

// Permite a los componentes hijos acceder a los datos y acciones de clientes.
export function useClients() {
	const context = useContext(ClientsContext); // Lee el valor del proveedor más cercano.
	// Avisa al desarrollador si un componente llama a useClients fuera de ClientsProvider.
	if (!context) throw new Error("useClients must be used inside ClientsProvider");
	return context; // Entrega al componente el estado compartido y las funciones para trabajar con las filas.
}
