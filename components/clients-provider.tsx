"use client";

import { createContext, useContext, type ReactNode } from "react";
import { saveClient, deleteClients } from "@/app/actions";
import { useEditableRows } from "@/hooks/useEditableRows";
import type { clientDetails } from "@/db/schema";

export type ClientDetails = typeof clientDetails.$inferSelect;

const ClientsContext = createContext<ReturnType<typeof useEditableRows<ClientDetails>> | null>(null);

export function ClientsProvider({ initialClients, children }: { initialClients: ClientDetails[]; children: ReactNode }) {
	const value = useEditableRows<ClientDetails>(initialClients, () => ({
		id: "", nombre: null, apellido: null, direccion: null, email: null, telefono: null, trabajo: null,
	}), saveClient, deleteClients);
	return <ClientsContext.Provider value={value}>{children}</ClientsContext.Provider>;
}

export function useClients() {
	const context = useContext(ClientsContext);
	if (!context) throw new Error("useClients must be used inside ClientsProvider");
	return context;
}
