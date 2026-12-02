import { useRef, useState, useTransition } from "react"; // Estado del formulario, referencia para evitar envíos duplicados y transición para indicar una operación pendiente.
import type { RowDraft } from "@/db/schema"; // Tipo de una fila en edición cuyo ID puede estar pendiente de asignación.

// Gestiona la selección y edición de clientes o envíos. Cada tipo de fila se identifica por un ID de texto o numérico.
export function useEditableRows<Row extends { id: string | number }>(
	rows: Row[], // Registros actuales que entrega el proveedor de la tabla.
	createDraft: () => RowDraft<Row>, // Prepara los valores iniciales de un registro nuevo.
	save: (draft: RowDraft<Row>, adding: boolean) => Promise<string | null>, // Guarda el borrador como alta o edición y devuelve un mensaje de error o null si tuvo éxito.
	remove: (ids: Row["id"][]) => Promise<string | null>, // Elimina los registros indicados y devuelve un mensaje de error o null si tuvo éxito.
) {
	// Empieza sin filas marcadas. El conjunto almacena cada ID seleccionado una sola vez.
	const [checkedIds, setCheckedIds] = useState(() => new Set<Row["id"]>());
	const [draft, setDraft] = useState<RowDraft<Row> | null>(null); // Datos que se editan en el formulario. null indica que está cerrado.
	const [isAdding, setIsAdding] = useState(false); // Indica si el borrador corresponde a un registro nuevo.
	const [formError, setFormError] = useState(""); // Mensaje que muestra el diálogo cuando falla una operación.
	const [pendingDeleteIds, setPendingDeleteIds] = useState<Row["id"][]>([]); // IDs que el usuario debe confirmar antes de eliminar.
	// isPending permite deshabilitar los controles mientras React procesa la operación iniciada con startTransition.
	const [isPending, startTransition] = useTransition();
	// Bloqueo inmediato para impedir un segundo envío, incluso antes de que se actualicen los botones.
	const submitting = useRef(false);
	// Conserva en la selección solo los IDs marcados que todavía existen entre las filas recibidas.
	const selectedIds = new Set(rows.map((row) => row.id).filter((id) => checkedIds.has(id)));
	const hasSelectedRow = selectedIds.size > 0; // El menú permite solicitar la eliminación cuando hay alguna fila seleccionada.
	const allSelected = hasSelectedRow && selectedIds.size === rows.length; // La casilla general se marca si la tabla tiene filas y todas están seleccionadas.

	// Invierte la selección de una sola fila al pulsar su casilla.
	function toggleSelected(id: Row["id"]) {
		setCheckedIds((previous) => { // Usa la selección más reciente, incluso si hubo varios clics seguidos.
			const next = new Set(previous); // Copia el conjunto para actualizarlo sin modificar el estado anterior.
			if (next.has(id)) next.delete(id); // Desmarca la fila si el ID ya estaba seleccionado.
			else next.add(id); // Marca la fila si todavía no estaba en el conjunto.
			return next; // Entrega a React la nueva selección.
		});
	}

	// Abre el formulario para añadir una fila.
	function startAdd() {
		setIsAdding(true); // Indica que al guardar se creará un registro.
		setDraft(createDraft()); // Solicita al proveedor un borrador con los valores iniciales de esta tabla.
	}

	// Cierra el formulario y descarta su estado de edición.
	function closeForm() {
		setIsAdding(false); // Sale del modo de añadir.
		setFormError(""); // Limpia el mensaje de error para la próxima apertura.
		setDraft(null); // Descarta el borrador y cierra el diálogo.
	}

	// Limpia la solicitud de eliminación al cancelarla o después de completarla.
	function cancelDelete() {
		setPendingDeleteIds([]); // Vacía la lista de IDs pendientes y cierra el diálogo de confirmación.
		setFormError(""); // Limpia cualquier error de la operación.
	}

	// Controla la casilla del encabezado de la tabla.
	function toggleAll() {
		// Si todas las filas están marcadas, limpia la selección. En los demás casos, marca todos los IDs actuales.
		setCheckedIds(allSelected ? new Set() : new Set(rows.map((row) => row.id)));
	}

	// Ejecuta un guardado o una eliminación y llama a onSuccess solo cuando la acción termina con éxito.
	function submit(action: () => Promise<string | null>, onSuccess: () => void) {
		if (submitting.current) return; // Ignora otro intento mientras haya una operación en curso.
		submitting.current = true; // Activa el bloqueo antes de iniciar la acción asíncrona.
		setFormError(""); // Retira el mensaje del intento anterior.
		// Inicia la transición que mantiene la operación marcada como pendiente en la interfaz.
		startTransition(async () => {
			try {
				const error = await action(); // Espera el resultado del guardado o de la eliminación.
				if (error) setFormError(error); // Muestra el mensaje de error que devolvió la acción.
				else onSuccess(); // Aplica los cambios de la interfaz cuando la acción devuelve null.
			} catch { // Captura una excepción si no se pudo obtener el resultado esperado.
				// Avisa de que el resultado es incierto para que el usuario pueda comprobar los datos antes de reintentar.
				setFormError(
					"No se pudo confirmar la operación. Recarga la página para comprobar los cambios.",
				);
			} finally {
				submitting.current = false; // Libera el bloqueo tanto al completar la operación como al fallar.
			}
		});
	}

	// Procesa los IDs que el usuario aceptó eliminar en el diálogo.
	function confirmDelete() {
		if (!pendingDeleteIds.length) return; // Sale si no hay filas pendientes de eliminación.
		submit(
			() => remove(pendingDeleteIds), // Solicita al proveedor que elimine esos registros.
			() => {
				// Tras una eliminación exitosa, reúne los IDs eliminados para retirarlos de la selección.
				const deleted = new Set(pendingDeleteIds);
				setCheckedIds((previous) => new Set([...previous].filter((id) => !deleted.has(id)))); // Conserva las demás filas marcadas.
				cancelDelete(); // Limpia la solicitud y cierra la confirmación.
			},
		);
	}

	// Procesa el borrador que se envió desde el formulario.
	function saveRow(updated: RowDraft<Row>) {
		submit(
			() => save(updated, isAdding), // El proveedor recibe los datos y el indicador que distingue entre añadir y editar.
			() => {
				// Después de guardar, retira la marca de la fila si el borrador ya incluye su ID.
				if (updated.id !== undefined) {
					const id = updated.id; // Conserva el ID para usarlo al actualizar la selección.
					setCheckedIds((previous) => { // Parte de la selección más reciente.
						const next = new Set(previous); // Copia el conjunto para conservar las marcas de las otras filas.
						next.delete(id); // Quita el ID guardado si estaba marcado.
						return next; // Aplica la selección actualizada.
					});
				}
				closeForm(); // Cierra el formulario después del guardado exitoso, incluso si el borrador no tenía ID.
			},
		);
	}

	// Busca la fila que se puede editar desde el menú. Si la selección está vacía o es múltiple, devuelve undefined.
	const selectedRow =
		selectedIds.size === 1 ? rows.find((row) => selectedIds.has(row.id)) : undefined;

	// Abre la edición de la única fila seleccionada.
	function editSelected() {
		if (selectedRow) setDraft(selectedRow); // Carga sus datos en el borrador si se encontró la fila.
	}

	// Expone a la tabla y al menú los datos y las acciones de esta instancia del hook.
	return {
		// Filas y selección que las casillas y el menú deben reflejar.
		rows,
		selectedIds,
		hasSelectedRow,
		allSelected,
		// Borrador, modo de edición y acciones para abrir o cerrar el formulario.
		draft,
		setDraft,
		isAdding,
		startAdd,
		closeForm,
		// Mensaje de la última operación e indicador de trabajo en curso.
		formError,
		isPending,
		// Acciones de las casillas y del botón que guarda el borrador.
		toggleSelected,
		toggleAll,
		saveRow,
		// IDs pendientes y acción del botón que confirma la eliminación.
		pendingDeleteIds,
		confirmDelete,
		// Desde el menú general, copia la selección actual para que el diálogo confirme ese grupo de filas.
		requestDeleteSelected: () => setPendingDeleteIds([...selectedIds]),
		// Desde el menú de una fila, pide confirmación únicamente para su ID.
		requestDeleteRow: (id: Row["id"]) => setPendingDeleteIds([id]),
		cancelDelete, // Permite cerrar la confirmación y descartar la solicitud.
		canEditSelected: !!selectedRow, // Habilita Editar en el menú si se encontró exactamente una fila.
		editSelected, // Abre el formulario para esa fila.
	};
}
