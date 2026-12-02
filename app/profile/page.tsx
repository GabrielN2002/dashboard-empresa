import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"; // Organizan el título y los datos del perfil en una tarjeta.
import { Label } from "@/components/ui/label"; // Presenta cada dato junto a su etiqueta.
import { getSession } from "../actions"; // Lee la sesión del usuario a partir de la cookie de la solicitud.

// Desactiva la validación de navegación instantánea para /profile, ya que la página espera los datos de la sesión.
export const instant = false;

// Next.js ejecuta este componente en el servidor cuando el usuario visita /profile.
export default async function Profile() {
	const session = await getSession(); // Obtiene el nombre de usuario y la contraseña que se mostrarán en el perfil.
	return (
		// Centra la tarjeta dentro del espacio disponible y deja un margen alrededor.
		<div className="flex items-center justify-center m-3">
			<Card className="w-full max-w-5xl"> {/* La tarjeta ocupa el ancho disponible hasta el límite de max-w-5xl. */}
				{/* El encabezado separa el título de los datos del usuario. */}
				<CardHeader>
					{/* Muestra Perfil en letra grande y negrita. */}
					<CardTitle className="text-5xl font-bold">Perfil</CardTitle>
				</CardHeader>
				{/* Distribuye los datos en una columna con espacio entre las etiquetas y margen interior. */}
				<CardContent className="flex flex-col p-10 gap-5">
					{/* Muestra el nombre de usuario de la sesión junto a Username. */}
					<Label className="text-xl">Username: {session.username}</Label>
					{/* Muestra la contraseña de la sesión como texto visible junto a Password. */}
					<Label className="text-xl">Password: {session.password}</Label>
				</CardContent>
			</Card>
		</div>
	);
}
