// Wspólne dla obu wersji strony: pamięć przeglądarki, szukanie elementów, menu, wczytanie danych.

import { sprawdzDane } from "./logika.js";

export const KLUCZ_JEZYKA = "jezyk";

/**
 * @param {string} klucz
 * @returns {string | null}
 */
export function zapamietane(klucz) {
	try {
		return localStorage.getItem(klucz);
	} catch {
		return null; // pamięć zablokowana (np. tryb prywatny) – jak pierwsza wizyta
	}
}

/**
 * @param {string} klucz
 * @param {string} wartosc
 */
export function zapamietaj(klucz, wartosc) {
	try {
		localStorage.setItem(klucz, wartosc);
	} catch {
		// bez pamięci wybór działa do końca wizyty
	}
}

/**
 * @template {Element} T
 * @param {string} selektor
 * @param {{ new (): T }} typ
 * @returns {T}
 */
export function element(selektor, typ) {
	const el = document.querySelector(selektor);
	if (!(el instanceof typ)) throw new Error(`Brak elementu ${selektor}`);
	return el;
}

/**
 * @param {string} selektor
 * @param {(el: HTMLElement) => void} zrob
 */
export function kazdy(selektor, zrob) {
	for (const el of document.querySelectorAll(selektor)) {
		if (el instanceof HTMLElement) zrob(el);
	}
}

/**
 * Przycisk otwiera i zamyka listę (wygląd: CSS po aria-expanded). Zamyka ją też klik
 * obok, Esc (fokus wraca na przycisk) i wybór pozycji z listy, ale nie przełącznika.
 * @param {HTMLElement} przycisk
 * @param {HTMLElement} lista
 */
export function podlaczMenu(przycisk, lista) {
	const otwarte = () => przycisk.getAttribute("aria-expanded") === "true";
	const ustaw = (/** @type {boolean} */ czy) =>
		przycisk.setAttribute("aria-expanded", String(czy));

	przycisk.addEventListener("click", () => ustaw(!otwarte()));

	for (const pozycja of lista.querySelectorAll(
		'a, button:not([role="switch"])',
	)) {
		pozycja.addEventListener("click", () => ustaw(false));
	}

	document.addEventListener("click", (e) => {
		if (!(e.target instanceof Node)) return;
		if (!przycisk.contains(e.target) && !lista.contains(e.target)) ustaw(false);
	});

	document.addEventListener("keydown", (e) => {
		if (e.key !== "Escape" || !otwarte()) return;
		ustaw(false);
		przycisk.focus();
	});
}

/**
 * @param {string} adres
 * @returns {Promise<import("../typy").Dane>}
 */
export async function wczytajDane(adres) {
	const odpowiedz = await fetch(adres);
	if (!odpowiedz.ok) throw new Error(`${adres}: HTTP ${odpowiedz.status}`);
	return sprawdzDane(await odpowiedz.json());
}
