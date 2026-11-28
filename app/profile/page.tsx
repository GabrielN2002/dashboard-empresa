import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { Label } from "@/components/ui/label";
import { getSession } from "../actions";

//Supress Next.js Blocking Route error
export const instant = false;

export default async function Profile() {
	const session = await getSession();
	return (
		<div className="flex items-center justify-center m-3">
			<Card className="w-full max-w-5xl">
				<CardHeader>
					<CardTitle className="text-5xl font-bold">Perfil</CardTitle>
				</CardHeader>
				<CardContent className="flex flex-col p-10 gap-5">
					<Label className="text-xl">Username: {session.username}</Label>
					<Label className="text-xl">Password: {session.password}</Label>
				</CardContent>
			</Card>
		</div>
	);
}
