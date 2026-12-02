"use client"; // Permite editar el envío y elegir su cliente desde el navegador.

import { useClients } from "./clients-provider"; // Lee los clientes disponibles para asociarlos al envío.
import { EditableTable, EditFieldGroup } from "./editable-table"; // Tabla compartida y secciones del formulario de edición.
import { useShipments } from "./shipments-provider"; // Accede al estado y a las acciones de los envíos.
import { Field } from "./ui/field"; // Agrupa cada entrada con su etiqueta.
import { Input } from "./ui/input"; // Recoge los datos de mercancía y venta.
import { Label } from "./ui/label"; // Identifica los controles del formulario.
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select"; // Construye el selector de cliente, su lista de opciones y el valor visible.

// Relaciona cada campo del envío con el encabezado que se muestra en la tabla, en este orden.
const columns = [
	{ key: "mercancia", heading: "Mercancía" },
	{ key: "vendedor", heading: "Vendedor" },
	{ key: "fechaVenta", heading: "Fecha de venta" },
	{ key: "precio", heading: "Precio" },
	{ key: "idCliente", heading: "ID del cliente" },
] as const; // Mantiene las claves de columna como valores literales para TypeScript.

// Muestra los envíos y proporciona a la tabla compartida los campos específicos de mercancía, cliente y venta.
export default function ShipmentsTable() {
	const model = useShipments(); // Obtiene las filas y operaciones del proveedor de envíos.
	const { draft, setDraft } = model; // Lee el envío en edición y la función para actualizar el borrador.
	const { rows: clients } = useClients(); // Toma las filas del proveedor de clientes y les da el nombre local clients.
	// Prepara las opciones del selector. Cada opción tiene un valor para el borrador y una etiqueta visible.
	const clientOptions = [
		{ value: null, label: "Sin cliente" }, // Permite dejar el envío sin cliente asignado.
		...clients.map((client) => ({ // Añade una opción por cliente.
			value: client.id, // El valor que se guarda en idCliente es el ID del cliente.
			label: [client.id, client.nombre, client.apellido].filter(Boolean).join(" "), // Forma la etiqueta con el ID y las partes disponibles del nombre.
		})),
	];
	// Comprueba si el borrador ya tiene un ID de cliente que falta en la lista actual.
	if (draft?.idCliente != null && !clients.some((client) => client.id === draft.idCliente)) {
		clientOptions.push({ value: draft.idCliente, label: draft.idCliente }); // Incluye ese ID como opción para que la asociación existente siga visible al editar.
	}

	return (
		// Entrega el estado y las columnas a la tabla. «shipment» se usa en controles accesibles y «envío» en los diálogos.
		<EditableTable model={model} columns={columns} rowName="shipment" dialogRowName="envío">
			{/* Los campos se muestran cuando se añade o edita un envío. */}
			{draft && (
				<>
					{/* La primera sección reúne la descripción de la mercancía y el cliente asociado. */}
					<EditFieldGroup title="Mercancía y cliente">
						{/* La mercancía ocupa ambas columnas desde el tamaño de pantalla sm. */}
						<Field className="sm:col-span-2">
							<Label htmlFor="mercancia">Mercancía</Label>
							<Input
								// id vincula la etiqueta con la entrada y name identifica el dato del formulario.
								id="mercancia"
								name="mercancia"
								// Muestra texto vacío cuando la mercancía es nula.
								value={draft.mercancia ?? ""}
								// Actualiza la mercancía en el borrador y usa null si se borra el texto.
								onChange={(event) => setDraft({ ...draft, mercancia: event.target.value || null })}
							/>
						</Field>
						{/* El selector de cliente también ocupa el ancho de ambas columnas. */}
						<Field className="sm:col-span-2">
							<Label htmlFor="idCliente">ID del cliente</Label>
							<Select<string>
								// Identifica el selector y le entrega las opciones con sus etiquetas.
								name="idCliente"
								items={clientOptions}
								// Muestra el cliente del borrador y actualiza su ID al elegir otra opción.
								value={draft.idCliente}
								onValueChange={(idCliente) => setDraft({ ...draft, idCliente })}
							>
								{/* El botón se vincula con su etiqueta y muestra el valor seleccionado. */}
								<SelectTrigger id="idCliente" className="w-full">
									<SelectValue />
								</SelectTrigger>
								{/* Genera la lista desplegable con una clave distinta para cada cliente y para «Sin cliente». */}
								<SelectContent>
									{clientOptions.map(({ value, label }) => (
										<SelectItem key={value === null ? "unassigned" : `client-${value}`} value={value}>
											{label}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</Field>
					</EditFieldGroup>
					{/* Agrupa el vendedor, la fecha y el precio en la sección de venta. */}
					<EditFieldGroup title="Datos de la venta">
						{/* El vendedor ocupa ambas columnas. Su etiqueta se vincula a la entrada mediante el id. */}
						<Field className="sm:col-span-2">
							<Label htmlFor="vendedor">Vendedor</Label>
							<Input
								id="vendedor"
								name="vendedor"
								// Muestra el vendedor actual. Al borrar el texto, guarda null en el borrador.
								value={draft.vendedor ?? ""}
								onChange={(event) => setDraft({ ...draft, vendedor: event.target.value || null })}
							/>
						</Field>
						{/* La fecha de venta se introduce como texto. */}
						<Field>
							<Label htmlFor="fechaVenta">Fecha de venta</Label>
							<Input
								id="fechaVenta"
								name="fechaVenta"
								// Muestra la fecha actual y actualiza solo esa propiedad al escribir.
								value={draft.fechaVenta ?? ""}
								onChange={(event) => setDraft({ ...draft, fechaVenta: event.target.value || null })}
							/>
						</Field>
						{/* La etiqueta Precio identifica la entrada numérica. */}
						<Field>
							<Label htmlFor="precio">Precio</Label>
							<Input
								id="precio"
								name="precio"
								// Acepta valores numéricos con incrementos de una unidad.
								type="number"
								step="1"
								// Rellena inicialmente la entrada con el precio del envío si ya existe.
								defaultValue={draft.precio ?? ""}
								// Copia el precio como número al borrador y usa null cuando se vacía la entrada.
								onChange={(event) => setDraft({ ...draft, precio: event.target.value ? event.target.valueAsNumber : null })}
							/>
						</Field>
					</EditFieldGroup>
				</>
			)}
		</EditableTable>
	);
}
