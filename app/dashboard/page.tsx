import Dashboard from "@/components/dashboard";
import { db } from "@/db";
import { clientDetails, sentShipments } from "@/db/schema";

export const metadata = { title: "Panel · Clientes y envíos" };

export default async function DashboardPage() {
	const [clients, shipments] = await Promise.all([
		db.select().from(clientDetails),
		db.select().from(sentShipments),
	]);
	return <Dashboard clients={clients} shipments={shipments} />;
}
