"use client";

import { useClients } from "./clients-provider";
import { EditableTable, EditFieldGroup } from "./editable-table";
import { Field } from "./ui/field";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

const columns = [
	{ key: "nombre", heading: "Nombre" },
	{ key: "apellido", heading: "Apellido" },
	{ key: "direccion", heading: "Direccion" },
	{ key: "email", heading: "Email" },
	{ key: "telefono", heading: "Telefono" },
	{ key: "trabajo", heading: "Trabajo" },
] as const;

const editSections = [
	{
		title: "Datos personales",
		fields: [
			{ key: "id", label: "ID del cliente" },
			{ key: "nombre", label: "Nombre" },
			{ key: "apellido", label: "Apellido" },
			{ key: "trabajo", label: "Ocupación" },
		],
	},
	{
		title: "Datos de contacto",
		fields: [
			{ key: "email", label: "Correo electrónico" },
			{ key: "telefono", label: "Teléfono" },
			{ key: "direccion", label: "Dirección" },
		],
	},
] as const;

export default function ClientsTable() {
	const model = useClients();
	const { draft, setDraft } = model;

	return (
		<EditableTable model={model} columns={columns} rowName="client" dialogRowName="cliente">
			{draft && editSections.map(({ title, fields }) => (
				<EditFieldGroup key={title} title={title}>
					{fields.filter(({ key }) => key !== "id" || model.isAdding).map(({ key, label }) => (
						<Field key={key} className={["id", "trabajo", "direccion"].includes(key) ? "sm:col-span-2" : undefined}>
							<Label htmlFor={key}>{label}</Label>
							<Input
								id={key}
								name={key}
								required={key === "id"}
								value={draft[key] ?? ""}
								onChange={(event) => setDraft({ ...draft, [key]: event.target.value })}
							/>
						</Field>
					))}
				</EditFieldGroup>
			))}
		</EditableTable>
	);
}
