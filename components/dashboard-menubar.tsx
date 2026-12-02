import { useRouter } from "next/navigation"; // Permite volver a la página de inicio al cerrar el formulario.
import {
	Menubar, // Contenedor de la barra que reúne File y Edit.
	MenubarContent, // Panel desplegable con las opciones de un menú.
	MenubarGroup, // Agrupa opciones relacionadas.
	MenubarItem, // Opción que el usuario puede activar.
	MenubarMenu, // Vincula el botón de un menú con su panel desplegable.
	MenubarSeparator, // Línea que separa grupos de opciones.
	MenubarShortcut, // Coloca el atajo junto al nombre de la opción.
	MenubarTrigger, // Botón que abre el menú.
} from "@/components/ui/menubar";
import { Kbd } from "./ui/kbd"; // Da formato de tecla al texto de cada atajo.
import { useDeviceOS } from "@/hooks/useDeviceOS"; // Identifica el sistema operativo para adaptar los atajos.
import { useClients } from "./clients-provider"; // Da acceso a la selección y las acciones de la tabla de clientes.
import { useShipments } from "./shipments-provider"; // Da acceso a la selección y las acciones de la tabla de envíos.
import { useEffect } from "react"; // Permite registrar y retirar el manejador del teclado.

// El panel indica con clientsTabActive si el usuario está viendo los clientes.
export default function DashboardMenubar({ clientsTabActive }: { clientsTabActive: boolean }) {
	const router = useRouter(); // Controla la navegación desde la opción Close Form.
	const clients = useClients(); // Lee el estado que el menú comparte con la tabla de clientes.
	const shipments = useShipments(); // Lee el estado que el menú comparte con la tabla de envíos.
	// Toma las acciones y condiciones de selección de la tabla que está en pantalla.
	const { startAdd, canEditSelected, editSelected, hasSelectedRow, requestDeleteSelected } =
		clientsTabActive ? clients : shipments;
	const isMac = useDeviceOS() === "macOS"; // En macOS, la tecla de impresión es Comando y los atajos se muestran con símbolos.

	// Mantiene los atajos de la ventana sincronizados con la pestaña y la selección actuales.
	useEffect(() => {
		// Examina cada pulsación antes de decidir si corresponde a una acción del menú.
		function handleKeyDown(event: KeyboardEvent) {
			// Ignora eventos ya atendidos, repeticiones de una tecla sostenida y pulsaciones usadas para componer texto.
			if (event.defaultPrevented || event.repeat || event.isComposing) return;

			const target = event.target; // Elemento que recibió la pulsación.
			// Deja que el texto editable, los controles de entrada y los diálogos manejen sus propias teclas.
			if (
				target instanceof HTMLElement &&
				(target.isContentEditable ||
					target.closest('input, textarea, select, [role="dialog"], [role="alertdialog"]'))
			)
				return;

			// Combina los modificadores pulsados con el código físico de la tecla, por ejemplo «Ctrl+KeyP».
			const shortcut = [
				event.ctrlKey && "Ctrl",
				event.metaKey && "Meta",
				event.altKey && "Alt",
				event.shiftKey && "Shift",
				event.code,
			]
				.filter(Boolean) // Descarta los modificadores que no están pulsados.
				.join("+"); // Une las partes en el mismo orden que usan los casos de abajo.

			// Ejecuta la acción correspondiente. Cada break termina el caso después de atender la tecla.
			switch (shortcut) {
				case isMac ? "Meta+KeyP" : "Ctrl+KeyP":
					event.preventDefault(); // Evita que el navegador procese también su atajo de impresión.
					window.print(); // Abre el diálogo de impresión para el reporte de la tabla visible.
					break;

				case "Escape":
					// Si hay un menú abierto, deja que Escape lo cierre antes de permitir la salida del panel.
					if (document.querySelector('[role="menu"]')) return;
					event.preventDefault(); // Toma el control de Escape para cerrar el formulario.
					router.replace("/"); // Vuelve al inicio y reemplaza la entrada actual del historial.
					break;

				case "Alt+Shift+KeyQ":
					event.preventDefault(); // Reserva esta combinación para la opción Exit.
					window.close(); // Solicita al navegador que cierre la ventana o pestaña actual.
					break;

				case "Alt+Shift+KeyA":
					event.preventDefault(); // Reserva esta combinación para añadir una fila.
					startAdd(); // Abre el formulario con un borrador nuevo en la tabla activa.
					break;

				case "F2":
					if (!canEditSelected) return; // Solo se puede editar si hay exactamente una fila seleccionada.
					event.preventDefault(); // Intercepta F2 cuando se puede editar.
					editSelected(); // Abre el formulario con los datos de la fila seleccionada.
					break;

				case "Delete":
					if (!hasSelectedRow) return; // Requiere al menos una fila seleccionada.
					event.preventDefault(); // Intercepta Delete cuando hay una selección.
					requestDeleteSelected(); // Pide confirmación para eliminar las filas seleccionadas.
					break;
			}
		}

		window.addEventListener("keydown", handleKeyDown); // Escucha el teclado mientras se muestra el menú del panel.
		// Retira este manejador al desmontar el componente o antes de registrar uno actualizado.
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [
		// React vuelve a registrar el manejador si cambia alguno de los valores que usa.
		isMac,
		router,
		startAdd,
		canEditSelected,
		editSelected,
		hasSelectedRow,
		requestDeleteSelected,
	]);

	return (
		// Mantiene la barra visible en la parte superior al desplazarse y la oculta al imprimir.
		<Menubar className="print:hidden sticky top-0 bg-sidebar mb-6 z-10">
			{/* File agrupa las acciones de impresión, regreso al inicio y salida. */}
			<MenubarMenu>
				<MenubarTrigger>File</MenubarTrigger>
				{/* Excluye de la impresión el desplegable aunque esté abierto. */}
				<MenubarContent className="print:hidden">
					<MenubarGroup>
						{/* Print abre el diálogo de impresión. La etiqueta muestra ⌘P en macOS y Ctrl+P en los demás sistemas. */}
						<MenubarItem onClick={() => window.print()}>
							Print
							<MenubarShortcut>
								<Kbd>{isMac ? "⌘P" : "Ctrl+P"}</Kbd>
							</MenubarShortcut>
						</MenubarItem>
						{/* Close Form vuelve al inicio. Esc ofrece la misma acción desde el teclado. */}
						<MenubarItem onClick={() => router.replace("/")}>
							Close Form
							<MenubarShortcut>
								<Kbd>Esc</Kbd>
							</MenubarShortcut>
						</MenubarItem>
					</MenubarGroup>
					{/* Separa Exit de las acciones que mantienen abierta la aplicación. */}
					<MenubarSeparator />
					<MenubarGroup>
						{/* Exit solicita cerrar la ventana. Su atajo usa Opción y Mayús en macOS, o Alt y Mayús en los demás sistemas. */}
						<MenubarItem onClick={() => window.close()}>
							Exit
							<MenubarShortcut>
								<Kbd>{isMac ? "⌥⇧Q" : "Alt+Shift+Q"}</Kbd>
							</MenubarShortcut>
						</MenubarItem>
					</MenubarGroup>
				</MenubarContent>
			</MenubarMenu>

			{/* Edit reúne las operaciones sobre las filas de la pestaña activa. */}
			<MenubarMenu>
				<MenubarTrigger>Edit</MenubarTrigger>
				<MenubarContent>
					<MenubarGroup>
						{/* Add Row inicia un registro nuevo y muestra la combinación de teclas para añadirlo. */}
						<MenubarItem onClick={startAdd}>
							Add Row
							<MenubarShortcut>
								<Kbd>{isMac ? "⌥⇧A" : "Alt+Shift+A"}</Kbd>
							</MenubarShortcut>
						</MenubarItem>
						<MenubarItem
							// Habilita Edit Row cuando hay una sola fila seleccionada.
							disabled={!canEditSelected}
							// Abre esa fila para editarla, igual que F2.
							onClick={editSelected}
						>
							Edit Row
							<MenubarShortcut>
								<Kbd>F2</Kbd>
							</MenubarShortcut>
						</MenubarItem>
					</MenubarGroup>
					{/* Separa la eliminación de las opciones de añadir y editar. */}
					<MenubarSeparator />
					<MenubarGroup>
						<MenubarItem
							// Habilita Remove Row cuando hay una o más filas seleccionadas.
							disabled={!hasSelectedRow}
							// Abre la confirmación de eliminación, igual que la tecla Delete.
							onClick={requestDeleteSelected}
						>
							Remove Row
							<MenubarShortcut>
								<Kbd>Delete</Kbd>
							</MenubarShortcut>
						</MenubarItem>
					</MenubarGroup>
				</MenubarContent>
			</MenubarMenu>
		</Menubar>
	);
}
