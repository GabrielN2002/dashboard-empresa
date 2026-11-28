import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
	const cookie = request.cookies.get("session");
	let loggedIn = false;

	if (cookie) {
		try {
			loggedIn = JSON.parse(cookie.value)?.loggedIn === true;
		} catch {
			// Treat an invalid session cookie as signed out.
		}
	}

	const { pathname } = request.nextUrl;
	if (loggedIn && pathname === "/login") {
		return NextResponse.redirect(new URL("/dashboard", request.url));
	}
	if (!loggedIn && pathname === "/dashboard") {
		return NextResponse.redirect(new URL("/login", request.url));
	}
	return NextResponse.next();
}

export const config = {
	matcher: ["/dashboard", "/login"],
};
