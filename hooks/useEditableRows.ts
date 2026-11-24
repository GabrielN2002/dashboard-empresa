import { useRef, useState, useTransition } from "react";
import type { RowDraft } from "@/db/schema";

export function useEditableRows<Row extends { id: string | number }>(
	rows: Row[],
	createDraft: () => RowDraft<Row>,
	save: (draft: RowDraft<Row>, adding: boolean) => Promise<string | null>,
	remove: (ids: Row["id"][]) => Promise<string | null>,
) {
	const [checkedIds, setCheckedIds] = useState(() => new Set<Row["id"]>());
	const [draft, setDraft] = useState<RowDraft<Row> | null>(null);
	const [isAdding, setIsAdding] = useState(false);
	const [formError, setFormError] = useState("");
	const [pendingDeleteIds, setPendingDeleteIds] = useState<Row["id"][]>([]);
	const [isPending, startTransition] = useTransition();
	const submitting = useRef(false);
	const selectedIds = new Set(rows.map((row) => row.id).filter((id) => checkedIds.has(id)));
	const hasSelectedRow = selectedIds.size > 0;
	const allSelected = hasSelectedRow && selectedIds.size === rows.length;

	function toggleSelected(id: Row["id"]) {
		setCheckedIds((previous) => {
			const next = new Set(previous);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	}

	function startAdd() {
		setIsAdding(true);
		setDraft(createDraft());
	}

	function closeForm() {
		setIsAdding(false);
		setFormError("");
		setDraft(null);
	}

	function cancelDelete() {
		setPendingDeleteIds([]);
		setFormError("");
	}

	function toggleAll() {
		setCheckedIds(allSelected ? new Set() : new Set(rows.map((row) => row.id)));
	}

	function submit(action: () => Promise<string | null>, onSuccess: () => void) {
		if (submitting.current) return;
		submitting.current = true;
		setFormError("");
		startTransition(async () => {
			try {
				const error = await action();
				if (error) setFormError(error);
				else onSuccess();
			} catch {
				setFormError(
					"No se pudo confirmar la operación. Recarga la página para comprobar los cambios.",
				);
			} finally {
				submitting.current = false;
			}
		});
	}

	function confirmDelete() {
		if (!pendingDeleteIds.length) return;
		submit(
			() => remove(pendingDeleteIds),
			() => {
				const deleted = new Set(pendingDeleteIds);
				setCheckedIds((previous) => new Set([...previous].filter((id) => !deleted.has(id))));
				cancelDelete();
			},
		);
	}

	function saveRow(updated: RowDraft<Row>) {
		submit(
			() => save(updated, isAdding),
			() => {
				if (updated.id !== undefined) {
					const id = updated.id;
					setCheckedIds((previous) => {
						const next = new Set(previous);
						next.delete(id);
						return next;
					});
				}
				closeForm();
			},
		);
	}

	const selectedRow =
		selectedIds.size === 1 ? rows.find((row) => selectedIds.has(row.id)) : undefined;

	function editSelected() {
		if (selectedRow) setDraft(selectedRow);
	}

	return {
		rows,
		selectedIds,
		hasSelectedRow,
		allSelected,
		draft,
		setDraft,
		isAdding,
		startAdd,
		closeForm,
		formError,
		isPending,
		toggleSelected,
		toggleAll,
		saveRow,
		pendingDeleteIds,
		confirmDelete,
		requestDeleteSelected: () => setPendingDeleteIds([...selectedIds]),
		requestDeleteRow: (id: Row["id"]) => setPendingDeleteIds([id]),
		cancelDelete,
		canEditSelected: !!selectedRow,
		editSelected,
	};
}
