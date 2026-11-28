import NavBar from "@/components/navbar";
import { ThemeProvider } from "@/components/theme-provider";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import { getSession } from "./actions";
import "./globals.css";

const geistSans = Geist({
	variable: "--font-geist-sans",
	subsets: ["latin"],
});

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
});

async function SessionNavBar() {
	const session = await getSession();

	return <NavBar session={session} />;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
	return (
		<html
			lang="en"
			className={`${geistSans.variable} ${geistMono.variable} print:font-arial print:text-xs print:[print-color-adjust:exact] h-full antialiased`}
			suppressHydrationWarning
		>
			<body className="min-h-full mx-3">
				<ThemeProvider
					attribute="class"
					defaultTheme="system"
					enableSystem
					disableTransitionOnChange
				>
					<Suspense fallback={null}>
						<SessionNavBar />
					</Suspense>
					{children}
				</ThemeProvider>
			</body>
		</html>
	);
}
