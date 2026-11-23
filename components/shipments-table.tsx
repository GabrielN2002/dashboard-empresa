"use client";

import { useClients } from "./clients-provider";
import { EditableTable, EditFieldGroup } from "./editable-table";
import { useShipments } from "./shipments-provider";
import { Field } from "./ui/field";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";

const columns = [
	{ key: "mercancia", heading: "Mercancía" },
	{ key: "vendedor", heading: "Vendedor" },
	{ key: "fechaVenta", heading: "Fecha de venta" },
	{ key: "precio", heading: "Precio" },
	{ key: "idCliente", heading: "ID del cliente" },
] as const;

export default function ShipmentsTable() {
	const model = useShipments();
	const { draft, setDraft } = model;
	const { rows: clients } = useClients();
	const clientOptions = [
		{ value: null, label: "Sin cliente" },
		...clients.map((client) => ({
			value: client.id,
			label: [client.id, client.nombre, client.apellido].filter(Boolean).join(" "),
		})),
	];
	if (draft?.idCliente != null && !clients.some((client) => client.id === draft.idCliente)) {
		clientOptions.push({ value: draft.idCliente, label: draft.idCliente });
	}

	return (
		<EditableTable model={model} columns={columns} rowName="shipment" dialogRowName="envío">
			{draft && (
				<>
					<EditFieldGroup title="Mercancía y cliente">
						<Field className="sm:col-span-2">
							<Label htmlFor="mercancia">Mercancía</Label>
							<Input
								id="mercancia"
								name="mercancia"
								value={draft.mercancia ?? ""}
								onChange={(event) => setDraft({ ...draft, mercancia: event.target.value || null })}
							/>
						</Field>
						<Field className="sm:col-span-2">
							<Label htmlFor="idCliente">ID del cliente</Label>
							<Select<string>
								name="idCliente"
								items={clientOptions}
								value={draft.idCliente}
								onValueChange={(idCliente) => setDraft({ ...draft, idCliente })}
							>
								<SelectTrigger id="idCliente" className="w-full">
									<SelectValue />
								</SelectTrigger>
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
					<EditFieldGroup title="Datos de la venta">
						<Field className="sm:col-span-2">
							<Label htmlFor="vendedor">Vendedor</Label>
							<Input
								id="vendedor"
								name="vendedor"
								value={draft.vendedor ?? ""}
								onChange={(event) => setDraft({ ...draft, vendedor: event.target.value || null })}
							/>
						</Field>
						<Field>
							<Label htmlFor="fechaVenta">Fecha de venta</Label>
							<Input
								id="fechaVenta"
								name="fechaVenta"
								value={draft.fechaVenta ?? ""}
								onChange={(event) => setDraft({ ...draft, fechaVenta: event.target.value || null })}
							/>
						</Field>
						<Field>
							<Label htmlFor="precio">Precio</Label>
							<Input
								id="precio"
								name="precio"
								type="number"
								step="1"
								defaultValue={draft.precio ?? ""}
								onChange={(event) => setDraft({ ...draft, precio: event.target.value ? event.target.valueAsNumber : null })}
							/>
						</Field>
					</EditFieldGroup>
				</>
			)}
		</EditableTable>
	);
}
