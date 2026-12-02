"use client"; // Permite cambiar de pestaña desde el navegador y actualizar el panel.

import { useState } from "react"; // Guarda qué pestaña está seleccionada.
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"; // Vinculan cada selector de pestaña con su contenido.
import ClientsTable from "./clients-table"; // Tabla que muestra los datos de los clientes.
import { ClientsProvider, type ClientDetails } from "./clients-provider"; // Estado compartido de clientes y tipo de cada registro.
import DashboardMenubar from "./dashboard-menubar"; // Menú de acciones del panel.
import ShipmentsTable from "./shipments-table"; // Tabla que muestra la mercancía transportada.
import { ShipmentsProvider, type Shipment } from "./shipments-provider"; // Estado compartido de envíos y tipo de cada registro.

type DashboardProps = { // Define los datos iniciales que la página /dashboard entrega al panel.
	clients: ClientDetails[]; // Lista de clientes leídos de la base de datos.
	shipments: Shipment[]; // Lista de envíos leídos de la base de datos.
};

// Recibe ambas listas y muestra sus tablas en pestañas que comparten un menú.
export default function Dashboard({ clients, shipments }: DashboardProps) {
	// Abre el panel en «Datos del Cliente» y conserva la selección al cambiar de pestaña.
	const [activeTab, setActiveTab] = useState("userDetails");

	return (
		// Comparte las filas de clientes y su selección entre la tabla y el menú.
		<ClientsProvider initialClients={clients}>
			{/* Comparte las filas de envíos y su selección con esos mismos controles. */}
			<ShipmentsProvider initialShipments={shipments}>
				{/* El menú usa esta condición para aplicar sus acciones a la tabla activa. */}
				<DashboardMenubar clientsTabActive={activeTab === "userDetails"} />
				<Tabs
					// Selecciona la pestaña cuyo valor coincide con activeTab.
					value={activeTab}
					// Guarda el valor de la pestaña que el usuario acaba de elegir.
					onValueChange={setActiveTab}
				>
					{/* Centra los dos selectores en pantalla y los oculta al imprimir. */}
					<TabsList className="self-center print:hidden">
						{/* Cada valor identifica el panel de contenido que abre el selector. */}
						<TabsTrigger value="userDetails">Datos del Cliente</TabsTrigger>
						<TabsTrigger value="sentShipments">Mercancia Transportada</TabsTrigger>
					</TabsList>
					{/* Deja un margen alrededor del encabezado del reporte y de la tabla. */}
					<div className="m-5">
						{/* Muestra el encabezado solo al imprimir y lo centra sobre la tabla. */}
						<div className="hidden print:flex my-10 justify-center">
							{/* Enmarca el nombre de la base de datos y el de la tabla seleccionada. */}
							<p className="border py-2 px-3 rounded-xl">
								Empresa:{" "}
								{/* El título del reporte cambia según la pestaña activa. */}
								{activeTab == "userDetails" ? "Datos del Cliente" : "Mercancia Transportada"}
							</p>
						</div>
						{/* Muestra la tabla de clientes cuando está seleccionada la pestaña userDetails. */}
						<TabsContent value="userDetails">
							<ClientsTable />
						</TabsContent>
						{/* Muestra la tabla de envíos cuando está seleccionada la pestaña sentShipments. */}
						<TabsContent value="sentShipments">
							<ShipmentsTable />
						</TabsContent>
					</div>
				</Tabs>
			</ShipmentsProvider>
		</ClientsProvider>
	);
}
