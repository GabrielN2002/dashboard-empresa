import { Button } from "@/components/ui/button"; // Da al acceso al panel el estilo de los botones de la aplicación.
import { Card, CardFooter, CardHeader } from "@/components/ui/card"; // Organizan el título y el botón dentro de una tarjeta.
import { ArrowRight } from "lucide-react"; // Añade una flecha al texto «Abrir panel».
import Link from "next/link"; // Permite navegar desde el inicio hasta el panel.

// Define el título que aparece en la pestaña del navegador al visitar el inicio.
export const metadata = { title: "Inicio · Clientes y envíos" };

// Next.js muestra este componente cuando el usuario visita la ruta principal (/).
export default function Home() {
	return (
		// Agrupa el contenido principal de la página de inicio.
		<main
			// Indica a los lectores de pantalla que este contenido está en español.
			lang="es"
			// Centra la tarjeta en una cuadrícula con espacio interior. flex-1 permite crecer dentro de un contenedor flex.
			className="grid flex-1 place-items-center p-4"
		>
			{/* La tarjeta ocupa el ancho disponible hasta el límite definido por max-w-sm. */}
			<Card className="w-full max-w-sm">
				{/* El encabezado de la tarjeta contiene el título visible de la página. */}
				<CardHeader>
					{/* Destaca el título principal con letra grande, seminegrita y poco espacio entre caracteres. */}
					<h1 className="text-2xl font-semibold tracking-tight">Clientes y envíos</h1>
				</CardHeader>
				{/* El pie de la tarjeta reúne el enlace y su botón de acceso al panel. */}
				<CardFooter>
					<Link
						// Abre el panel de clientes y envíos cuando el usuario activa el enlace.
						href="/dashboard"
						// Evita que Next.js precargue el panel antes de que el usuario abra el enlace.
						prefetch={false}
					>
						{/* El texto identifica la acción. aria-hidden oculta la flecha decorativa a los lectores de pantalla. */}
						<Button>
							Abrir panel <ArrowRight aria-hidden="true" />
						</Button>
					</Link>
				</CardFooter>
			</Card>
		</main>
	);
}
