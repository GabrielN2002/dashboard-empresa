"use client";

import { userLogout } from "@/app/actions";
import { Button } from "@/components/ui/button";
import {
	NavigationMenu,
	NavigationMenuContent,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
	NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Menu, User } from "lucide-react";

import Link from "next/link";

import { Label } from "./ui/label";
type Session = {
	username: string;
	password: string;
	loggedIn: boolean;
};
type NavBarProps = {
	session: Session;
};

export default function NavBar({ session }: NavBarProps) {
	return (
		<div className="print:hidden flex my-5 me-5">
			<NavigationMenu>
				<NavigationMenuList>
					<NavigationMenuItem className="md:hidden">
						<NavigationMenuTrigger
							render={
								<Button variant="ghost">
									<Menu />
								</Button>
							}
						></NavigationMenuTrigger>
						<NavigationMenuContent className="w-dvw">
							<NavigationMenuLink
								closeOnClick
								className="px-3 text-base"
								render={<Link href="/" />}
							>
								Inicio
							</NavigationMenuLink>
							<NavigationMenuLink
								closeOnClick
								className="px-3 text-base"
								render={<Link href="/dashboard" />}
							>
								Panel
							</NavigationMenuLink>
						</NavigationMenuContent>
					</NavigationMenuItem>
					<NavigationMenuItem className=" hidden md:flex">
						<NavigationMenuLink
							className="px-3 text-base"
							render={<Link href="/" />}
						>
							Inicio
						</NavigationMenuLink>
					</NavigationMenuItem>
					<NavigationMenuItem className=" hidden md:flex">
						<NavigationMenuLink
							className="px-3 text-base"
							render={<Link href="/dashboard" />}
						>
							Panel
						</NavigationMenuLink>
					</NavigationMenuItem>
				</NavigationMenuList>
			</NavigationMenu>
			<div className="flex gap-3 w-full justify-end">
				{session.loggedIn ? <Label>{session.username}</Label> : ""}
				<DropdownMenu>
					<DropdownMenuTrigger
						render={
							<Button
								variant="ghost"
								size="icon-lg"
								aria-label="My Account"
							/>
						}
					>
						<User className="size-5" />
					</DropdownMenuTrigger>
					<DropdownMenuContent>
						<DropdownMenuGroup className="gap-5">
							{session.loggedIn ? (
								<>
									<DropdownMenuLabel>Mi Cuenta</DropdownMenuLabel>
									<Link href="/profile">
										<DropdownMenuItem>Perfil</DropdownMenuItem>
									</Link>
								</>
							) : (
								""
							)}
						</DropdownMenuGroup>
						<DropdownMenuGroup>
							{session.loggedIn ? (
								<>
									<DropdownMenuSeparator />
									<DropdownMenuItem
										className="text-destructive"
										onClick={() => userLogout()}
									>
										Logout
									</DropdownMenuItem>
								</>
							) : (
								<Link href="/login">
									<DropdownMenuItem>Login</DropdownMenuItem>
								</Link>
							)}
						</DropdownMenuGroup>
					</DropdownMenuContent>
				</DropdownMenu>
			</div>
		</div>
	);
}
