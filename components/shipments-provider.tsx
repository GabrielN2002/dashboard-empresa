"use client"; // Permite gestionar en el navegador la selección y edición de envíos.

import { createContext, useContext, type ReactNode } from "react"; // Crea y lee el contexto. ReactNode describe el contenido que recibe el proveedor.
import { saveShipment, deleteShipments } from "@/app/actions"; // Acciones del servidor que guardan o eliminan envíos.
import { useEditableRows } from "@/hooks/useEditableRows"; // Gestiona las filas seleccionadas, el borrador y las operaciones de edición.
import type { sentShipments } from "@/db/schema"; // Usa la definición de la tabla para obtener el tipo de sus filas.

// Drizzle deduce de las columnas de la tabla el tipo de un envío leído de la base de datos.
export type Shipment = typeof sentShipments.$inferSelect;

// ReturnType toma el tipo que devuelve useEditableRows para envíos. Fuera del proveedor, el contexto vale null.
const ShipmentsContext = createContext<ReturnType<typeof useEditableRows<Shipment>> | null>(null);

// Recibe las filas de envíos del panel y los componentes hijos que podrán consultarlas.
export function ShipmentsProvider({ initialShipments, children }: { initialShipments: Shipment[]; children: ReactNode }) {
	// El hook usa la lista inicial y llama a esta función cada vez que se abre el formulario para añadir un envío.
	const value = useEditableRows<Shipment>(initialShipments, () => ({
		// Los campos del envío empiezan sin valor. SQLite asigna el ID al guardar el nuevo registro.
		mercancia: null, vendedor: null, fechaVenta: null, precio: null, idCliente: null,
	}), saveShipment, deleteShipments); // El hook llama a estas acciones al guardar una fila o confirmar una eliminación.
	// La tabla y el menú reciben las mismas filas, selección y acciones a través de este contexto.
	return <ShipmentsContext.Provider value={value}>{children}</ShipmentsContext.Provider>;
}

// Permite a los componentes hijos acceder a los datos y acciones de envíos.
export function useShipments() {
	const context = useContext(ShipmentsContext); // Lee el valor del proveedor más cercano.
	// Avisa al desarrollador si un componente llama a useShipments fuera de ShipmentsProvider.
	if (!context) throw new Error("useShipments must be used inside ShipmentsProvider");
	return context; // Entrega al componente el estado compartido y las funciones para trabajar con las filas.
}
