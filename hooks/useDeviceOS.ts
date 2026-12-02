// Limita el resultado a los tres sistemas que se buscan y a «Unknown» si no hay coincidencia.
type OperatingSystem = "macOS" | "Windows" | "Linux" | "Unknown";

// Identifica el sistema a partir del texto que el navegador proporciona en userAgent.
function getOperatingSystem(): OperatingSystem {
	// Si el entorno no ofrece navigator, devuelve el valor de reserva antes de intentar leerlo.
	if (typeof navigator === "undefined") return "Unknown";

	const userAgent = navigator.userAgent; // Contiene los nombres de plataforma que se comprobarán a continuación.

	// La opción i permite reconocer los nombres sin distinguir mayúsculas de minúsculas.
	if (/Windows/i.test(userAgent)) return "Windows";
	if (/Macintosh|Mac OS X/i.test(userAgent)) return "macOS"; // Acepta cualquiera de los dos nombres de Mac.
	if (/Linux/i.test(userAgent)) return "Linux"; // Clasifica como Linux las cadenas que incluyen esa palabra.

	return "Unknown"; // El navegador proporcionó un identificador que no coincide con los patrones anteriores.
}

// El menú del panel usa este hook para elegir la tecla de impresión y las etiquetas de los atajos.
export function useDeviceOS() {
	return getOperatingSystem(); // Devuelve el resultado de la detección en esta llamada.
}
