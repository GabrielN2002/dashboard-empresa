"use client"; // Permite que el formulario responda a los cambios del usuario en el navegador.

import { useClients } from "./clients-provider"; // Accede al estado de clientes que la tabla comparte con el menú.
import { EditableTable, EditFieldGroup } from "./editable-table"; // Tabla reutilizable y grupo de campos del formulario.
import { Field } from "./ui/field"; // Agrupa una etiqueta con su entrada.
import { Input } from "./ui/input"; // Entrada de texto para editar un dato del cliente.
import { Label } from "./ui/label"; // Etiqueta visible asociada a la entrada.

// Define las columnas en el orden en que aparecen. Cada key indica qué dato leer y heading es su encabezado.
const columns = [
	{ key: "nombre", heading: "Nombre" },
	{ key: "apellido", heading: "Apellido" },
	{ key: "direccion", heading: "Direccion" },
	{ key: "email", heading: "Email" },
	{ key: "telefono", heading: "Telefono" },
	{ key: "trabajo", heading: "Trabajo" },
] as const; // Conserva los nombres de los campos como claves literales para TypeScript.

// Configura las secciones del formulario. Cada key apunta a un campo del borrador y label es el texto que ve el usuario.
const editSections = [
	{
		title: "Datos personales", // Reúne la identificación, el nombre, el apellido y la ocupación.
		fields: [
			{ key: "id", label: "ID del cliente" },
			{ key: "nombre", label: "Nombre" },
			{ key: "apellido", label: "Apellido" },
			{ key: "trabajo", label: "Ocupación" },
		],
	},
	{
		title: "Datos de contacto", // Reúne los medios de contacto y la dirección del cliente.
		fields: [
			{ key: "email", label: "Correo electrónico" },
			{ key: "telefono", label: "Teléfono" },
			{ key: "direccion", label: "Dirección" },
		],
	},
] as const; // Conserva las claves concretas que se usarán para leer y actualizar el borrador.

// Muestra los clientes y define los campos que se pueden editar en el diálogo de la tabla.
export default function ClientsTable() {
	const model = useClients(); // Obtiene las filas, la selección y las acciones del proveedor de clientes.
	const { draft, setDraft } = model; // Lee el registro en edición y la función para actualizarlo mientras se escribe.

	return (
		// Pasa las columnas y el estado a la tabla. «client» identifica los controles accesibles y «cliente» se usa en los diálogos.
		<EditableTable model={model} columns={columns} rowName="client" dialogRowName="cliente">
			{/* Si hay un borrador, crea un grupo por cada sección del formulario. */}
			{draft && editSections.map(({ title, fields }) => (
				<EditFieldGroup key={title} title={title}>
					{/* Al añadir un cliente se incluye el ID. Al editarlo se muestran solo los demás campos. */}
					{fields.filter(({ key }) => key !== "id" || model.isAdding).map(({ key, label }) => (
						// El ID, la ocupación y la dirección ocupan las dos columnas cuando hay espacio.
						<Field key={key} className={["id", "trabajo", "direccion"].includes(key) ? "sm:col-span-2" : undefined}>
							{/* Vincula la etiqueta con la entrada que tiene el mismo id. */}
							<Label htmlFor={key}>{label}</Label>
							<Input
								// Usa la clave del campo para identificar la entrada y darle nombre en el formulario.
								id={key}
								name={key}
								// Exige el ID para poder enviar el formulario de un cliente nuevo.
								required={key === "id"}
								// Presenta el campo vacío cuando el valor del borrador es nulo.
								value={draft[key] ?? ""}
								// Actualiza solo esta propiedad del borrador y conserva lo escrito en los demás campos.
								onChange={(event) => setDraft({ ...draft, [key]: event.target.value })}
							/>
						</Field>
					))}
				</EditFieldGroup>
			))}
		</EditableTable>
	);
}
