"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ClientsTable from "./clients-table";
import { ClientsProvider, type ClientDetails } from "./clients-provider";
import DashboardMenubar from "./dashboard-menubar";
import ShipmentsTable from "./shipments-table";
import { ShipmentsProvider, type Shipment } from "./shipments-provider";

export default function Dashboard({
	clients,
	shipments,
}: {
	clients: ClientDetails[];
	shipments: Shipment[];
}) {
	const [activeTab, setActiveTab] = useState("userDetails");

	return (
		<ClientsProvider initialClients={clients}>
			<ShipmentsProvider initialShipments={shipments}>
				<DashboardMenubar clientsTabActive={activeTab === "userDetails"} />
				<Tabs
					value={activeTab}
					onValueChange={setActiveTab}
				>
					<TabsList className="self-center print:hidden">
						<TabsTrigger value="userDetails">Datos del Cliente</TabsTrigger>
						<TabsTrigger value="sentShipments">Mercancia Transportada</TabsTrigger>
					</TabsList>
					<div className="m-5">
						<div className="hidden print:flex my-10 justify-center">
							<p className="border py-2 px-3 rounded-xl">
								Empresa:{" "}
								{activeTab == "userDetails" ? "Datos del Cliente" : "Mercancia Transportada"}
							</p>
						</div>
						<TabsContent value="userDetails">
							<ClientsTable />
						</TabsContent>
						<TabsContent value="sentShipments">
							<ShipmentsTable />
						</TabsContent>
					</div>
				</Tabs>
			</ShipmentsProvider>
		</ClientsProvider>
	);
}
