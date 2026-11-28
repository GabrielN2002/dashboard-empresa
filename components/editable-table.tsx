"use client";

import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import type { ReactNode } from "react";
import type { useEditableRows } from "@/hooks/useEditableRows";
import { Checkbox } from "./ui/checkbox";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "./ui/button";
import { FieldSet, FieldLegend } from "./ui/field";
import { MoreHorizontalIcon } from "lucide-react";

export function EditFieldGroup({ title, children }: { title: string; children: ReactNode }) {
	return (
		<FieldSet className="min-w-0">
			<FieldLegend className="mb-3 font-semibold">{title}</FieldLegend>
			<div className="grid gap-4 sm:grid-cols-2">{children}</div>
		</FieldSet>
	);
}

type EditableTableProps<Row extends { id: string | number }> = {
	model: ReturnType<typeof useEditableRows<Row>>;
	columns: readonly { key: keyof Row; heading: string }[];
	rowName: string;
	dialogRowName: string;
	children: ReactNode;
};

export function EditableTable<Row extends { id: string | number }>({
	model,
	columns,
	rowName,
	dialogRowName,
	children,
}: EditableTableProps<Row>) {
	const {
		rows,
		selectedIds,
		hasSelectedRow,
		allSelected,
		draft,
		setDraft,
		toggleSelected,
		toggleAll,
		saveRow,
	} = model;
	const { pendingDeleteIds, requestDeleteRow, cancelDelete, confirmDelete } = model;

	return (
		<div className="flex flex-col gap-3">
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead className="print:hidden">
							<Checkbox
								aria-label={`Select all ${rowName}s`}
								checked={allSelected}
								indeterminate={hasSelectedRow && !allSelected}
								onCheckedChange={toggleAll}
								disabled={rows.length === 0}
							/>
						</TableHead>
						<TableHead className="print:font-bold">Id</TableHead>
						{columns.map(({ key, heading }) => (
							<TableHead className="print:font-bold" key={String(key)}>{heading}</TableHead>
						))}
						<TableHead className="print:hidden">Actions</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{rows.map((row) => (
						<TableRow key={row.id}>
							<TableCell className="print:hidden">
								<Checkbox
									aria-label={`Select ${rowName} ${row.id}`}
									checked={selectedIds.has(row.id)}
									onCheckedChange={() => toggleSelected(row.id)}
								/>
							</TableCell>
							<TableCell>{row.id}</TableCell>
							{columns.map(({ key }) => (
								<TableCell key={String(key)}>{String(row[key] ?? "")}</TableCell>
							))}
							<TableCell className="print:hidden">
								<DropdownMenu>
									<DropdownMenuTrigger
										render={
											<Button
												variant="ghost"
												aria-label={`Actions for ${rowName} ${row.id}`}
											/>
										}
									>
										<MoreHorizontalIcon />
									</DropdownMenuTrigger>
									<DropdownMenuContent>
										<DropdownMenuGroup>
											<DropdownMenuItem onClick={() => setDraft(row)}>Edit</DropdownMenuItem>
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
			<Dialog
				open={pendingDeleteIds.length > 0}
				onOpenChange={(open, details) => {
					if (model.isPending) details.cancel();
					else if (!open) cancelDelete();
				}}
			>
				{pendingDeleteIds.length > 0 && (
					<DialogContent
						lang="es"
						role="alertdialog"
						showCloseButton={false}
					>
						<DialogHeader>
							<DialogTitle>
								{pendingDeleteIds.length === 1
									? `¿Eliminar el ${dialogRowName} ${pendingDeleteIds[0]}?`
									: `¿Eliminar los ${pendingDeleteIds.length} ${dialogRowName}s seleccionados?`}
							</DialogTitle>
							<DialogDescription>
								{pendingDeleteIds.length === 1
									? "Se eliminará esta fila de la base de datos."
									: "Se eliminarán estas filas de la base de datos."}
							</DialogDescription>
						</DialogHeader>
						{model.formError && (
							<p
								role="alert"
								className="text-sm text-destructive"
							>
								{model.formError}
							</p>
						)}
						<DialogFooter>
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
			<Dialog
				open={draft !== null}
				onOpenChange={(open, details) => {
					if (model.isPending) details.cancel();
					else if (!open) model.closeForm();
				}}
			>
				{draft && (
					<DialogContent
						lang="es"
						className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-xl"
					>
						<DialogHeader className="shrink-0 border-b px-5 py-4 pr-12">
							<DialogTitle>
								{model.isAdding ? `Añadir ${dialogRowName}` : `Editar datos del ${dialogRowName}`}
							</DialogTitle>
							{!model.isAdding && (
								<DialogDescription>
									ID del {dialogRowName}: {draft.id}
								</DialogDescription>
							)}
						</DialogHeader>
						<form
							className="flex min-h-0 flex-col"
							onSubmit={(event) => {
								event.preventDefault();
								saveRow(draft);
							}}
						>
							<fieldset
								disabled={model.isPending}
								className="grid min-h-0 min-w-0 gap-6 overflow-y-auto overscroll-contain px-5 py-5"
							>
								{children}
								{model.formError && (
									<p
										role="alert"
										className="text-sm text-destructive"
									>
										{model.formError}
									</p>
								)}
							</fieldset>
							<DialogFooter className="m-0 shrink-0 flex-row justify-end">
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
								<Button
									type="submit"
									disabled={model.isPending}
								>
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
