import { Button } from "@/components/ui/button";
import { Card, CardFooter, CardHeader } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export const metadata = { title: "Inicio · Clientes y envíos" };

export default function Home() {
	return (
		<main
			lang="es"
			className="grid flex-1 place-items-center p-4"
		>
			<Card className="w-full max-w-sm">
				<CardHeader>
					<h1 className="text-2xl font-semibold tracking-tight">Clientes y envíos</h1>
				</CardHeader>
				<CardFooter>
					<Link
						href="/dashboard"
						prefetch={false}
					>
						<Button>
							Abrir panel <ArrowRight aria-hidden="true" />
						</Button>
					</Link>
				</CardFooter>
			</Card>
		</main>
	);
}
