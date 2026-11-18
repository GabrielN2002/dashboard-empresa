import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { usersDetails } from "@/db/schema";
import { drizzle } from "drizzle-orm/libsql/sqlite3";

const db = drizzle(process.env.DB_FILE_NAME!);

export default async function Home() {
	const result = await db.select().from(usersDetails);

	return (
		<div className="p-10">
			{result.map((user) => (
				<Card key={user.id}>
					<CardHeader>
						<CardTitle>Users</CardTitle>
					</CardHeader>
					<CardContent>
						<p>Name: {user.nombre}</p>
						<p>Last Name: {user.apellido}</p>
						<p>Email: {user.email}</p>
					</CardContent>
				</Card>
			))}
		</div>
	);
}
