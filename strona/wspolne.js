// Wspólne dla obu wersji strony: pamięć przeglądarki, szukanie elementów, wczytanie danych.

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
 * @param {string} adres
 * @returns {Promise<import("../typy").Dane>}
 */
export async function wczytajDane(adres) {
	const odpowiedz = await fetch(adres);
	if (!odpowiedz.ok) throw new Error(`${adres}: HTTP ${odpowiedz.status}`);
	return sprawdzDane(await odpowiedz.json());
}
