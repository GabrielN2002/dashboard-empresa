import Dashboard from "@/components/dashboard"; // Panel que muestra las pestañas de clientes y envíos.
import { db } from "@/db"; // Conexión que usa Drizzle para consultar la base de datos.
import { clientDetails, sentShipments } from "@/db/schema"; // Definiciones de las dos tablas que se consultan.

// Define el título que aparece en la pestaña del navegador al abrir el panel.
export const metadata = { title: "Panel · Clientes y envíos" };

// Carga en el servidor los datos que se muestran en la ruta /dashboard.
export default async function DashboardPage() {
	// Espera ambas consultas a la vez y asigna sus resultados a clients y shipments en ese orden.
	const [clients, shipments] = await Promise.all([
		db.select().from(clientDetails), // Lee todos los registros y columnas de la tabla de clientes.
		db.select().from(sentShipments), // Lee todos los registros y columnas de la tabla de mercancía transportada.
	]);
	// Pasa ambas listas al panel como datos iniciales de sus respectivas pestañas.
	return <Dashboard clients={clients} shipments={shipments} />;
}
