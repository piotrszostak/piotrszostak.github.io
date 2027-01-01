// Serwer folderu strona/ i uruchomienie przeglądarki dla testów głównych ścieżek.

import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, sep } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const FOLDER = fileURLToPath(new URL("../strona", import.meta.url));

/** @type {Record<string, string>} */
const TYPY = {
	".html": "text/html; charset=utf-8",
	".js": "text/javascript",
	".css": "text/css",
	".json": "application/json",
	".png": "image/png",
	".svg": "image/svg+xml",
	".ttf": "font/ttf",
	".woff2": "font/woff2",
};

const PRZEGLADARKI = new Map([
	["librewolf", { browser: "firefox", executablePath: "/usr/bin/librewolf" }],
	["brave", { browser: "chrome", executablePath: "/usr/bin/brave" }],
]);

export function uruchomPrzegladarke() {
	const nazwa = process.env.PRZEGLADARKA ?? "librewolf";
	const opcje = PRZEGLADARKI.get(nazwa);
	if (!opcje)
		throw new Error(
			`Nieznana przeglądarka PRZEGLADARKA="${nazwa}". Do wyboru: ${[...PRZEGLADARKI.keys()].join(", ")}.`,
		);
	return puppeteer.launch({ headless: true, timeout: 25_000, ...opcje });
}

export async function uruchomSerwer() {
	const serwer = createServer(async (pytanie, odpowiedz) => {
		try {
			const { pathname } = new URL(pytanie.url ?? "/", "http://127.0.0.1");
			const plik = join(
				FOLDER,
				decodeURIComponent(pathname),
				pathname.endsWith("/") ? "index.html" : "",
			);
			if (!plik.startsWith(FOLDER + sep)) throw new Error("Poza folderem");
			const tresc = await readFile(plik);
			odpowiedz.writeHead(200, {
				"content-type": TYPY[extname(plik)] ?? "application/octet-stream",
			});
			odpowiedz.end(tresc);
		} catch {
			odpowiedz.writeHead(404).end();
		}
	});
	await new Promise((gotowe, blad) => {
		serwer.once("error", blad);
		serwer.listen(0, "127.0.0.1", () => gotowe(undefined));
	});
	return serwer;
}
