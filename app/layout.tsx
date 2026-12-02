import NavBar from "@/components/navbar"; // Barra de navegación compartida por las páginas.
import { ThemeProvider } from "@/components/theme-provider"; // Aplica el tema claro u oscuro a la aplicación.
import { Geist, Geist_Mono } from "next/font/google"; // Permite configurar los dos fonts del proyecto.
import { Suspense } from "react"; // Permite mostrar la página mientras se obtiene la sesión de la barra.
import { getSession } from "./actions"; // Lee los datos de sesión de la cookie del usuario.
import "./globals.css"; // Carga los estilos que comparten todas las páginas.

const geistSans = Geist({ // Configura Geist para el texto de la aplicación.
	variable: "--font-geist-sans", // Expone la fuente mediante esta variable CSS.
	subsets: ["latin"], // Precarga los caracteres del alfabeto latino.
});

const geistMono = Geist_Mono({ // Configura Geist Mono para el texto de ancho fijo.
	variable: "--font-geist-mono", // Expone la fuente monoespaciada mediante esta variable CSS.
	subsets: ["latin"], // Precarga los caracteres latinos de Geist Mono.
});

async function SessionNavBar() { // Lee la sesión en el servidor y se la pasa a la barra de navegación para mostrar las opciones del usuario.
	const session = await getSession(); // Espera a que se lean los datos de la sesión actual.

	return <NavBar session={session} />; // Retorna el componente NavBar y le pasa la sesión como prop.
}

// Define la estructura común de todas las rutas. Next.js pasa el contenido de la ruta actual en children.
export default function RootLayout({ children }: LayoutProps<"/">) {
	return (
		<html
			// Declara el inglés como idioma principal del documento.
			lang="en"
			// Habilita ambas fuentes, usa toda la altura disponible y suaviza el texto en pantalla.
			// Al imprimir, usa Arial y texto pequeño, y pide al navegador que conserve los colores.
			className={`${geistSans.variable} ${geistMono.variable} print:font-arial print:text-xs print:[print-color-adjust:exact] h-full antialiased`}
			// Evita el aviso de React cuando el tema cambia la clase de <html> en el navegador.
			suppressHydrationWarning
		>
			{/* El cuerpo ocupa al menos la altura del documento y deja margen a ambos lados. */}
			<body className="min-h-full mx-3">
				{/* Comparte el tema entre la barra de navegación y el contenido de la página. */}
				<ThemeProvider
					// Aplica el tema mediante una clase CSS en <html>.
					attribute="class"
					// Usa la preferencia del sistema cuando el usuario aún no ha elegido un tema.
					defaultTheme="system"
					// Sigue los cambios entre claro y oscuro mientras el tema elegido sea el del sistema.
					enableSystem
					// Desactiva las transiciones CSS durante el cambio de tema.
					disableTransitionOnChange
				>
					{/* Deja vacío el espacio de la barra mientras se lee la sesión. */}
					<Suspense fallback={null}>
						{/* Muestra la barra con las opciones que corresponden al usuario. */}
						<SessionNavBar />
					</Suspense>
					{/* Inserta el contenido de la ruta actual debajo de la barra. */}
					{children}
				</ThemeProvider>
			</body>
		</html>
	);
}
