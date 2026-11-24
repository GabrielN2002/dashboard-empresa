import { useRouter } from "next/navigation";
import {
	Menubar,
	MenubarContent,
	MenubarGroup,
	MenubarItem,
	MenubarMenu,
	MenubarSeparator,
	MenubarShortcut,
	MenubarTrigger,
} from "@/components/ui/menubar";
import { Kbd } from "./ui/kbd";
import { useDeviceOS } from "@/hooks/useDeviceOS";
import { useClients } from "./clients-provider";
import { useShipments } from "./shipments-provider";
import { useEffect } from "react";

export default function DashboardMenubar({ clientsTabActive }: { clientsTabActive: boolean }) {
	const router = useRouter();
	const clients = useClients();
	const shipments = useShipments();
	const { startAdd, canEditSelected, editSelected, hasSelectedRow, requestDeleteSelected } =
		clientsTabActive ? clients : shipments;
	const isMac = useDeviceOS() === "macOS";

	useEffect(() => {
		function handleKeyDown(event: KeyboardEvent) {
			if (event.defaultPrevented || event.repeat || event.isComposing) return;

			const target = event.target;
			if (
				target instanceof HTMLElement &&
				(target.isContentEditable ||
					target.closest('input, textarea, select, [role="dialog"], [role="alertdialog"]'))
			)
				return;

			const shortcut = [
				event.ctrlKey && "Ctrl",
				event.metaKey && "Meta",
				event.altKey && "Alt",
				event.shiftKey && "Shift",
				event.code,
			]
				.filter(Boolean)
				.join("+");

			switch (shortcut) {
				case isMac ? "Meta+KeyP" : "Ctrl+KeyP":
					event.preventDefault();
					window.print();
					break;

				case "Escape":
					// Let an open menu handle Escape before navigating away.
					if (document.querySelector('[role="menu"]')) return;
					event.preventDefault();
					router.replace("/");
					break;

				case "Alt+Shift+KeyQ":
					event.preventDefault();
					window.close();
					break;

				case "Alt+Shift+KeyA":
					event.preventDefault();
					startAdd();
					break;

				case "F2":
					if (!canEditSelected) return;
					event.preventDefault();
					editSelected();
					break;

				case "Delete":
					if (!hasSelectedRow) return;
					event.preventDefault();
					requestDeleteSelected();
					break;
			}
		}

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [
		isMac,
		router,
		startAdd,
		canEditSelected,
		editSelected,
		hasSelectedRow,
		requestDeleteSelected,
	]);

	return (
		<Menubar className="print:hidden sticky top-0 bg-background mb-20 z-10">
			<MenubarMenu>
				<MenubarTrigger>File</MenubarTrigger>
				<MenubarContent className="print:hidden">
					<MenubarGroup>
						<MenubarItem onClick={() => window.print()}>
							Print
							<MenubarShortcut>
								<Kbd>{isMac ? "⌘P" : "Ctrl+P"}</Kbd>
							</MenubarShortcut>
						</MenubarItem>
						<MenubarItem onClick={() => router.replace("/")}>
							Close Form
							<MenubarShortcut>
								<Kbd>Esc</Kbd>
							</MenubarShortcut>
						</MenubarItem>
					</MenubarGroup>
					<MenubarSeparator />
					<MenubarGroup>
						<MenubarItem onClick={() => window.close()}>
							Exit
							<MenubarShortcut>
								<Kbd>{isMac ? "⌥⇧Q" : "Alt+Shift+Q"}</Kbd>
							</MenubarShortcut>
						</MenubarItem>
					</MenubarGroup>
				</MenubarContent>
			</MenubarMenu>

			<MenubarMenu>
				<MenubarTrigger>Edit</MenubarTrigger>
				<MenubarContent>
					<MenubarGroup>
						<MenubarItem onClick={startAdd}>
							Add Row
							<MenubarShortcut>
								<Kbd>{isMac ? "⌥⇧A" : "Alt+Shift+A"}</Kbd>
							</MenubarShortcut>
						</MenubarItem>
						<MenubarItem
							disabled={!canEditSelected}
							onClick={editSelected}
						>
							Edit Row
							<MenubarShortcut>
								<Kbd>F2</Kbd>
							</MenubarShortcut>
						</MenubarItem>
					</MenubarGroup>
					<MenubarSeparator />
					<MenubarGroup>
						<MenubarItem
							disabled={!hasSelectedRow}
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
