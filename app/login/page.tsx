"use client"; // Permite manejar los eventos del formulario y actualizar su estado en el navegador.
import { Button } from "@/components/ui/button"; // Botones para volver al inicio y enviar el formulario.
import { Card, CardAction, CardContent, CardHeader } from "@/components/ui/card"; // Distribuyen el enlace de regreso y los campos dentro de la tarjeta.
import {
	Field, // Agrupa la etiqueta, la entrada y el mensaje de error de un campo.
	FieldDescription, // Presenta las instrucciones para iniciar sesión.
	FieldError, // Muestra el mensaje de validación del campo.
	FieldGroup, // Organiza los campos y el botón de envío.
	FieldLabel, // Identifica cada entrada con una etiqueta visible.
	FieldLegend, // Da un título al conjunto de campos.
	FieldSet, // Agrupa los controles relacionados con el inicio de sesión.
} from "@/components/ui/field";
import { Input } from "@/components/ui/input"; // Entrada para escribir el usuario o la contraseña.
import { Spinner } from "@/components/ui/spinner"; // Indicador de carga del botón de envío.
import { useRouter } from "next/navigation"; // Permite navegar al inicio o al panel desde los botones.

import { ChangeEvent, SubmitEvent, useState } from "react"; // Tipos de los eventos de cambio y envío, y función para manejar el estado.
import { userLogin } from "../actions"; // Acción del servidor que guarda la sesión en una cookie.

type LoginErrors = { // Define los mensajes de validación del formulario.
	username: string; // Error del nombre de usuario.
	password: string; // Error de la contraseña.
};

// Muestra el formulario de la ruta /login.
export default function Login() {
	const [errors, setErrors] = useState<LoginErrors>({ username: "", password: "" }); // Ambos campos comienzan sin mensajes de error.
	const [loading, setLoading] = useState(false); // Controla el indicador de carga y si el botón de envío está deshabilitado.
	const router = useRouter(); // Da acceso a la navegación de Next.js desde este componente.

	// Valida el nombre de usuario cada vez que cambia el texto de la entrada.
	function handleUsername(e: ChangeEvent<HTMLInputElement>) {
		if (!e.target.value) { // Comprueba si la entrada quedó vacía.
			setErrors((prev) => ({ ...prev, username: "Invalid username" })); // Marca el error y conserva el estado de la contraseña.
		} else {
			setErrors((prev) => ({ ...prev, username: "" })); // Borra el mensaje cuando el usuario escribe algo.
		}
	}

	// Valida la contraseña cada vez que cambia el texto de la entrada.
	function handlePassword(e: ChangeEvent<HTMLInputElement>) {
		if (!e.target.value) { // Comprueba si la contraseña quedó vacía.
			setErrors((prev) => ({ ...prev, password: "Invalid password" })); // Marca el error y conserva el estado del nombre de usuario.
		} else {
			setErrors((prev) => ({ ...prev, password: "" })); // Borra el mensaje cuando se introduce una contraseña.
		}
	}

	// Comprueba los valores enviados antes de solicitar la creación de la sesión.
	async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
		e.preventDefault(); // Evita que el envío nativo del formulario recargue la página.
		const fields = new FormData(e.currentTarget); // Recoge los valores actuales de las entradas según su atributo name.
		const username = fields.get("username")?.toString() ?? ""; // Lee el nombre como texto o usa una cadena vacía si falta.
		const password = fields.get("password")?.toString() ?? ""; // Lee la contraseña como texto o usa una cadena vacía si falta.
		const nextErrors = { // Valida ambos campos al enviar, incluso si el usuario nunca los editó.
			username: username ? "" : "Invalid username", // Indica si falta el nombre de usuario.
			password: password ? "" : "Invalid password", // Indica si falta la contraseña.
		};

		setErrors(nextErrors); // Actualiza los mensajes que se muestran debajo de las entradas.
		if (nextErrors.username || nextErrors.password) return; // Detiene el envío si falta alguno de los dos valores.

		setLoading(true); // Activa el estado de carga.

		await userLogin(username, password); // Espera a que el servidor guarde la sesión con los datos enviados.

		router.push("/dashboard"); // Inicia la navegación al panel de clientes y envíos.
		setLoading(false); // Desactiva la carga inmediatamente después de solicitar la navegación.
	}
	return (
		<form
			// Declara POST como método de envío del formulario.
			method="post"
			// Entrega el evento de envío a la función que valida los campos.
			onSubmit={handleSubmit}
			// Centra la tarjeta en ambos ejes y ocupa la altura visible de la pantalla.
			className="flex flex-col h-dvh items-center justify-center"
		>
			{/* La tarjeta ocupa el ancho disponible hasta el límite de max-w-5xl. */}
			<Card className="w-full max-w-5xl">
				{/* El encabezado reserva un espacio para la acción de regreso al inicio. */}
				<CardHeader>
					<CardAction>
						{/* Al pulsar «Inicio», se solicita la navegación a la página principal. */}
						<Button onClick={() => router.push("/")}>Inicio</Button>
					</CardAction>
				</CardHeader>
				{/* El cuerpo de la tarjeta contiene los controles del formulario. */}
				<CardContent>
					{/* Agrupa los controles de acceso bajo el título «Login» y sus instrucciones. */}
					<FieldSet>
						<FieldLegend>Login</FieldLegend>
						<FieldDescription>Entre su username y poassword</FieldDescription>
						{/* Organiza las dos entradas y el botón que envía sus valores. */}
						<FieldGroup>
							{/* El valor de htmlFor vincula la etiqueta con el id de la entrada de usuario. */}
							<Field>
								<FieldLabel htmlFor="username">Username</FieldLabel>
								<Input
									// Identifica la entrada para su etiqueta.
									id="username"
									// Define la clave que FormData usa para leer el nombre.
									name="username"
									// Permite que el navegador sugiera un nombre de usuario guardado.
									autoComplete="username"
									// Muestra una pista mientras la entrada está vacía.
									placeholder="Username"
									// Valida el texto en cada cambio.
									onChange={handleUsername}
									// Comunica a las tecnologías de asistencia si el campo tiene un error.
									aria-invalid={Boolean(errors.username)}
								/>
								{/* Muestra el mensaje de validación asociado al nombre de usuario. */}
								<FieldError>{errors.username}</FieldError>
							</Field>
							{/* Agrupa la contraseña con su etiqueta y su mensaje de error. */}
							<Field>
								<FieldLabel htmlFor="password">Password</FieldLabel>
								<Input
									// Vincula esta entrada con la etiqueta «Password».
									id="password"
									// Define la clave que FormData usa para leer la contraseña.
									name="password"
									// Oculta los caracteres en pantalla mientras se escribe.
									type="password"
									// Indica al navegador que puede sugerir la contraseña guardada para esta cuenta.
									autoComplete="current-password"
									// Muestra una pista mientras la entrada está vacía.
									placeholder="Password"
									// Revisa la contraseña después de cada cambio.
									onChange={handlePassword}
									// Indica a las tecnologías de asistencia si hay un error en la contraseña.
									aria-invalid={Boolean(errors.password)}
								/>
								{/* Muestra el mensaje de validación asociado a la contraseña. */}
								<FieldError>{errors.password}</FieldError>
							</Field>
							<Button
								// Deshabilita el botón cuando el estado de carga está activo.
								disabled={loading}
								// Al pulsarlo, el formulario ejecuta handleSubmit.
								type="submit"
							>
								{/* El estado de carga determina si aparece el indicador o el texto «Login». */}
								{loading ? <Spinner /> : "Login"}
							</Button>
						</FieldGroup>
					</FieldSet>
				</CardContent>
			</Card>
		</form>
	);
}
