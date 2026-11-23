"use client";

import { createContext, useContext, type ReactNode } from "react";
import { saveShipment, deleteShipments } from "@/app/actions";
import { useEditableRows } from "@/hooks/useEditableRows";
import type { sentShipments } from "@/db/schema";

export type Shipment = typeof sentShipments.$inferSelect;

const ShipmentsContext = createContext<ReturnType<typeof useEditableRows<Shipment>> | null>(null);

export function ShipmentsProvider({ initialShipments, children }: { initialShipments: Shipment[]; children: ReactNode }) {
	const value = useEditableRows<Shipment>(initialShipments, () => ({
		mercancia: null, vendedor: null, fechaVenta: null, precio: null, idCliente: null,
	}), saveShipment, deleteShipments);
	return <ShipmentsContext.Provider value={value}>{children}</ShipmentsContext.Provider>;
}

export function useShipments() {
	const context = useContext(ShipmentsContext);
	if (!context) throw new Error("useShipments must be used inside ShipmentsProvider");
	return context;
}
