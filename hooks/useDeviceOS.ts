type OperatingSystem = "macOS" | "Windows" | "Linux" | "Unknown";

function getOperatingSystem(): OperatingSystem {
	if (typeof navigator === "undefined") return "Unknown";

	const userAgent = navigator.userAgent;

	if (/Windows/i.test(userAgent)) return "Windows";
	if (/Macintosh|Mac OS X/i.test(userAgent)) return "macOS";
	if (/Linux/i.test(userAgent)) return "Linux";

	return "Unknown";
}

export function useDeviceOS() {
	return getOperatingSystem();
}
