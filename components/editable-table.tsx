"use client"; // Permite seleccionar filas y manejar los menús y formularios en el navegador.

import {
	Table, // Contenedor de la tabla.
	TableBody, // Cuerpo donde se muestran los registros.
	TableCell, // Celda de datos.
	TableHead, // Celda que identifica una columna.
	TableHeader, // Sección de encabezados.
	TableRow, // Fila del encabezado o del cuerpo.
} from "@/components/ui/table";
import type { ReactNode } from "react"; // Tipo del contenido que cada tabla inserta en el formulario.
import type { useEditableRows } from "@/hooks/useEditableRows"; // Permite deducir el tipo del modelo que entrega el proveedor.
import { Checkbox } from "./ui/checkbox"; // Casilla para seleccionar una fila o la tabla completa.
import {
	DropdownMenu, // Menú de acciones para un registro.
	DropdownMenuContent, // Panel que contiene las opciones.
	DropdownMenuGroup, // Agrupa las acciones de la fila.
	DropdownMenuItem, // Opción que ejecuta una acción.
	DropdownMenuTrigger, // Control que abre el menú.
} from "./ui/dropdown-menu";
import {
	Dialog, // Controla la apertura de cada diálogo.
	DialogClose, // Convierte un botón en la acción de cerrar.
	DialogContent, // Contenedor del contenido del diálogo.
	DialogDescription, // Explica qué registro se edita o qué se va a eliminar.
	DialogFooter, // Agrupa los botones de confirmación y cancelación.
	DialogHeader, // Encabezado del diálogo.
	DialogTitle, // Título que identifica la operación.
} from "@/components/ui/dialog";
import { Button } from "./ui/button"; // Botones para abrir menús, cancelar y confirmar operaciones.
import { FieldSet, FieldLegend } from "./ui/field"; // Agrupan los campos relacionados bajo un título.
import { MoreHorizontalIcon } from "lucide-react"; // Icono de tres puntos del menú de cada fila.

// Agrupa los campos de una sección del formulario bajo el título que indica la tabla de clientes o envíos.
export function EditFieldGroup({ title, children }: { title: string; children: ReactNode }) {
	return (
		// Permite que el grupo se ajuste al ancho disponible.
		<FieldSet className="min-w-0">
			{/* Muestra el título de la sección como leyenda del grupo de campos. */}
			<FieldLegend className="mb-3 font-semibold">{title}</FieldLegend>
			{/* Distribuye los campos en una columna y pasa a dos desde el tamaño de pantalla sm. */}
			<div className="grid gap-4 sm:grid-cols-2">{children}</div>
		</FieldSet>
	);
}

// Row representa un cliente o un envío. Ambos tienen un ID que permite identificar la fila.
type EditableTableProps<Row extends { id: string | number }> = {
	model: ReturnType<typeof useEditableRows<Row>>; // Recibe el estado y las acciones que devuelve useEditableRows para este tipo de fila.
	columns: readonly { key: keyof Row; heading: string }[]; // Cada columna enlaza una propiedad de la fila con su encabezado visible.
	rowName: string; // Nombre en inglés para las etiquetas accesibles de las casillas y los menús.
	dialogRowName: string; // Nombre en español que se incorpora a los textos de los diálogos.
	children: ReactNode; // Campos de edición específicos de la tabla que usa este componente.
};

// Presenta los registros y utiliza el mismo flujo de selección, edición y eliminación para ambas tablas.
export function EditableTable<Row extends { id: string | number }>({
	model,
	columns,
	rowName,
	dialogRowName,
	children,
}: EditableTableProps<Row>) {
	// Extrae del modelo los datos y las funciones que se usan al mostrar las filas y editar un borrador.
	const {
		rows, // Registros que se muestran en el cuerpo de la tabla.
		selectedIds, // IDs de las filas seleccionadas.
		hasSelectedRow, // Indica si hay al menos una fila seleccionada.
		allSelected, // Indica si todas las filas están seleccionadas.
		draft, // Registro en edición o null cuando el formulario está cerrado.
		setDraft, // Abre o actualiza el borrador.
		toggleSelected, // Cambia la selección de una fila por su ID.
		toggleAll, // Selecciona todas las filas o desmarca la selección completa.
		saveRow, // Envía el borrador al proveedor para guardar los cambios.
	} = model;
	// Obtiene los IDs pendientes de eliminación y las acciones para solicitar, cancelar o confirmar el borrado.
	const { pendingDeleteIds, requestDeleteRow, cancelDelete, confirmDelete } = model;

	return (
		// Reúne la tabla y sus diálogos en un mismo contenedor.
		<div className="flex flex-col gap-3">
			<Table>
				{/* Construye la cabecera con la selección general, el ID, las columnas recibidas y las acciones. */}
				<TableHeader>
					<TableRow>
						{/* Oculta la casilla de selección general en el reporte impreso. */}
						<TableHead className="print:hidden">
							<Checkbox
								// Indica al lector de pantalla qué conjunto de registros puede seleccionar.
								aria-label={`Select all ${rowName}s`}
								// Marca la casilla si todas las filas están seleccionadas.
								checked={allSelected}
								// Muestra el estado intermedio cuando solo están seleccionadas algunas filas.
								indeterminate={hasSelectedRow && !allSelected}
								// Cambia la selección de toda la tabla al pulsar la casilla.
								onCheckedChange={toggleAll}
								// Deshabilita el control si la tabla está vacía.
								disabled={rows.length === 0}
							/>
						</TableHead>
						{/* El encabezado ID siempre se muestra. Los encabezados de datos se imprimen en negrita. */}
						<TableHead className="print:font-bold">Id</TableHead>
						{/* Crea un encabezado por columna usando su clave como identificador de React. */}
						{columns.map(({ key, heading }) => (
							<TableHead className="print:font-bold" key={String(key)}>{heading}</TableHead>
						))}
						{/* La columna de acciones solo aparece en pantalla. */}
						<TableHead className="print:hidden">Actions</TableHead>
					</TableRow>
				</TableHeader>
				{/* Genera una fila por registro y la identifica en React con su ID. */}
				<TableBody>
					{rows.map((row) => (
						<TableRow key={row.id}>
							{/* La casilla individual también se excluye del reporte impreso. */}
							<TableCell className="print:hidden">
								<Checkbox
									// Identifica la fila para quien usa un lector de pantalla.
									aria-label={`Select ${rowName} ${row.id}`}
									// Refleja si el ID está seleccionado y alterna solo esa fila al pulsar la casilla.
									checked={selectedIds.has(row.id)}
									onCheckedChange={() => toggleSelected(row.id)}
								/>
							</TableCell>
							{/* Muestra el ID antes de las columnas configuradas por la tabla de clientes o envíos. */}
							<TableCell>{row.id}</TableCell>
							{/* Lee las propiedades en el orden de las columnas y muestra una celda vacía si falta un valor. */}
							{columns.map(({ key }) => (
								<TableCell key={String(key)}>{String(row[key] ?? "")}</TableCell>
							))}
							{/* Presenta el menú de esta fila en pantalla y lo oculta al imprimir. */}
							<TableCell className="print:hidden">
								<DropdownMenu>
									{/* Utiliza un botón con el icono de tres puntos para abrir las acciones de la fila. */}
									<DropdownMenuTrigger
										render={
											<Button
												variant="ghost"
												// Da al botón un nombre accesible que incluye el tipo de registro y su ID.
												aria-label={`Actions for ${rowName} ${row.id}`}
											/>
										}
									>
										<MoreHorizontalIcon />
									</DropdownMenuTrigger>
									<DropdownMenuContent>
										<DropdownMenuGroup>
											{/* Edit carga esta fila como borrador y abre el formulario, aunque su casilla esté desmarcada. */}
											<DropdownMenuItem onClick={() => setDraft(row)}>Edit</DropdownMenuItem>
											{/* Delete usa el color de las acciones destructivas y pide confirmación para este ID. */}
											<DropdownMenuItem
												className="text-destructive"
												onClick={() => requestDeleteRow(row.id)}
											>
												Delete
											</DropdownMenuItem>
										</DropdownMenuGroup>
									</DropdownMenuContent>
								</DropdownMenu>
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
			{/* Abre la confirmación cuando hay uno o más IDs pendientes de eliminar. */}
			<Dialog
				open={pendingDeleteIds.length > 0}
				onOpenChange={(open, details) => {
					if (model.isPending) details.cancel(); // Impide cerrar el diálogo mientras se procesa la operación.
					else if (!open) cancelDelete(); // Al cerrar, descarta la solicitud de eliminación.
				}}
			>
				{/* Presenta la advertencia solo mientras haya registros pendientes de confirmación. */}
				{pendingDeleteIds.length > 0 && (
					<DialogContent
						// Anuncia la advertencia en español como diálogo de alerta y omite el botón de cierre de la esquina.
						lang="es"
						role="alertdialog"
						showCloseButton={false}
					>
						<DialogHeader>
							{/* El título identifica una sola fila por ID o indica la cantidad de filas seleccionadas. */}
							<DialogTitle>
								{pendingDeleteIds.length === 1
									? `¿Eliminar el ${dialogRowName} ${pendingDeleteIds[0]}?`
									: `¿Eliminar los ${pendingDeleteIds.length} ${dialogRowName}s seleccionados?`}
							</DialogTitle>
							{/* Advierte que la confirmación eliminará los registros de la base de datos. */}
							<DialogDescription>
								{pendingDeleteIds.length === 1
									? "Se eliminará esta fila de la base de datos."
									: "Se eliminarán estas filas de la base de datos."}
							</DialogDescription>
						</DialogHeader>
						{/* Si la eliminación falla, muestra el mensaje del proveedor y lo anuncia como alerta. */}
						{model.formError && (
							<p
								role="alert"
								className="text-sm text-destructive"
							>
								{model.formError}
							</p>
						)}
						<DialogFooter>
							{/* Cancelar cierra el diálogo y descarta la solicitud. El botón se bloquea durante la operación. */}
							<DialogClose
								render={
									<Button
										type="button"
										variant="outline"
										disabled={model.isPending}
									>
										Cancelar
									</Button>
								}
							/>
							{/* Solo este botón confirma la eliminación. Se deshabilita y cambia a «Eliminando…» mientras se procesa. */}
							<Button
								type="button"
								variant="destructive"
								onClick={confirmDelete}
								disabled={model.isPending}
							>
								{model.isPending ? "Eliminando…" : "Eliminar"}
							</Button>
						</DialogFooter>
					</DialogContent>
				)}
			</Dialog>
			{/* Abre el formulario cuando el proveedor prepara un borrador nuevo o selecciona un registro para editar. */}
			<Dialog
				open={draft !== null}
				onOpenChange={(open, details) => {
					if (model.isPending) details.cancel(); // Mantiene el formulario abierto mientras se guarda.
					else if (!open) model.closeForm(); // Al cerrar, descarta el borrador y limpia el estado del formulario.
				}}
			>
				{/* Usa el borrador actual para mostrar los datos en el diálogo. */}
				{draft && (
					<DialogContent
						// Identifica el contenido en español y limita el tamaño del diálogo al espacio disponible.
						lang="es"
						className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-xl"
					>
						{/* Mantiene el encabezado separado de los campos que se desplazan. */}
						<DialogHeader className="shrink-0 border-b px-5 py-4 pr-12">
							{/* El título distingue entre añadir un registro y editar uno existente. */}
							<DialogTitle>
								{model.isAdding ? `Añadir ${dialogRowName}` : `Editar datos del ${dialogRowName}`}
							</DialogTitle>
							{/* Al editar, muestra el ID del registro debajo del título. */}
							{!model.isAdding && (
								<DialogDescription>
									ID del {dialogRowName}: {draft.id}
								</DialogDescription>
							)}
						</DialogHeader>
						{/* Este formulario envía los valores que la tabla específica ha escrito en el borrador. */}
						<form
							className="flex min-h-0 flex-col"
							onSubmit={(event) => {
								event.preventDefault(); // Evita que el navegador recargue la página al enviar el formulario.
								saveRow(draft); // Solicita al proveedor que guarde el borrador como registro nuevo o como actualización.
							}}
						>
							<fieldset
								// Bloquea los campos mientras se guarda. Si no caben en el diálogo, permite desplazarlos verticalmente.
								disabled={model.isPending}
								className="grid min-h-0 min-w-0 gap-6 overflow-y-auto overscroll-contain px-5 py-5"
							>
								{/* Inserta aquí los campos de cliente o envío recibidos en children. */}
								{children}
								{/* Si el guardado falla, muestra el error en el formulario y lo anuncia al lector de pantalla. */}
								{model.formError && (
									<p
										role="alert"
										className="text-sm text-destructive"
									>
										{model.formError}
									</p>
								)}
							</fieldset>
							{/* Mantiene las acciones al pie del diálogo mientras se desplazan los campos. */}
							<DialogFooter className="m-0 shrink-0 flex-row justify-end">
								{/* Cancelar cierra el formulario y descarta la edición cuando no hay una operación pendiente. */}
								<DialogClose
									render={
										<Button
											type="button"
											variant="outline"
											disabled={model.isPending}
										>
											Cancelar
										</Button>
									}
								/>
								{/* Envía el formulario y evita otro envío mientras se espera la respuesta. */}
								<Button
									type="submit"
									disabled={model.isPending}
								>
									{/* Indica si se está guardando, si se añadirá un registro o si se actualizará uno existente. */}
									{model.isPending
										? "Guardando…"
										: model.isAdding
											? `Añadir ${dialogRowName}`
											: "Guardar cambios"}
								</Button>
							</DialogFooter>
						</form>
					</DialogContent>
				)}
			</Dialog>
		</div>
	);
}
