// Wersja jasna: wczytuje dane, wypełnia stronę w wybranym języku, obsługuje przyciski
// języka i kolorów, menu i dymek.

import {
	inicjaly,
	projektyDoWidoku,
	sprawdzDane,
	wybierzJezyk,
	wybierzMotyw,
} from "./logika.js";
import { TEKSTY } from "./teksty.js";

/** @typedef {import("../typy").Jezyk} Jezyk */

const KLUCZ_JEZYKA = "jezyk";
const KLUCZ_MOTYWU = "motyw"; // ten sam klucz czyta skrypt w <head> index.html
const CZAS_DYMKA_MS = 4000;

/**
 * @param {string} klucz
 * @returns {string | null}
 */
function zapamietane(klucz) {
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
function zapamietaj(klucz, wartosc) {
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
function element(selektor, typ) {
	const el = document.querySelector(selektor);
	if (!(el instanceof typ)) throw new Error(`Brak elementu ${selektor}`);
	return el;
}

const lista = element("#lista", HTMLElement);
const szablon = element("#szablon-projektu", HTMLTemplateElement);
const kosmos = element("#kosmos", HTMLButtonElement);
const dymek = element("#dymek", HTMLElement);
const poleInicjalow = element("#inicjaly", HTMLAnchorElement);
const przyciskJezyka = element("#jezyk", HTMLButtonElement);
const przyciskMotywu = element("#motyw", HTMLButtonElement);
const hamburger = element("#hamburger", HTMLButtonElement);
const menuLista = element("#menu-lista", HTMLElement);

/** @type {import("../typy").Dane | null} */
let dane = null;
/** @type {Jezyk} */
let jezyk = wybierzJezyk(zapamietane(KLUCZ_JEZYKA), navigator.languages ?? []);
let wybranyMotyw = zapamietane(KLUCZ_MOTYWU);
const systemCiemny = matchMedia("(prefers-color-scheme: dark)");
let bladDanych = false;

/**
 * @param {string} selektor
 * @param {(el: HTMLElement) => void} zrob
 */
function kazdy(selektor, zrob) {
	for (const el of document.querySelectorAll(selektor)) {
		if (el instanceof HTMLElement) zrob(el);
	}
}

function pokazListe() {
	const t = TEKSTY[jezyk];
	if (bladDanych || !dane) {
		lista.innerHTML = "";
		const p = document.createElement("p");
		p.className = "pusto";
		p.textContent = bladDanych ? t.blad : "";
		lista.append(p);
		return;
	}
	const projekty = projektyDoWidoku(dane.projekty, jezyk);
	if (projekty.length === 0) {
		const p = document.createElement("p");
		p.className = "pusto";
		p.textContent = t.pusto;
		lista.replaceChildren(p);
		return;
	}
	lista.replaceChildren(
		...projekty.map((p) => {
			const kopia = /** @type {DocumentFragment} */ (
				szablon.content.cloneNode(true)
			);
			const w = (/** @type {string} */ s) =>
				/** @type {HTMLElement} */ (kopia.querySelector(s));
			/** @type {HTMLImageElement} */ (w(".planeta")).src = p.planeta;
			w(".num").textContent = p.num;
			w(".nazwa").textContent = p.name;
			w(".desc").textContent = p.desc;
			w(".meta").textContent = p.tags ? `${p.lang} · ${p.tags}` : p.lang;
			const link = /** @type {HTMLAnchorElement} */ (w(".link"));
			if (p.url) {
				link.href = p.url;
				link.setAttribute("aria-label", `GITHUB: ${p.name}`);
			} else link.remove();
			const aplikacja = /** @type {HTMLAnchorElement} */ (w(".aplikacja"));
			if (p.app) {
				aplikacja.href = p.app;
				aplikacja.textContent = t.otworz;
				aplikacja.setAttribute("aria-label", `${t.otworzNazwa} ${p.name}`);
			} else aplikacja.remove();
			if (!p.app && !p.url) w(".proj-przyciski").remove();
			return kopia;
		}),
	);
}

/** @returns {Jezyk} język, na który przełączy przycisk */
function drugiJezyk() {
	return jezyk === "pl" ? "en" : "pl";
}

function pokaz() {
	const t = TEKSTY[jezyk];
	document.documentElement.lang = jezyk;
	kazdy("[data-t]", (el) => {
		el.textContent = t[/** @type {string} */ (el.dataset.t)];
	});
	kazdy("[data-t-label]", (el) => {
		el.setAttribute("aria-label", t[/** @type {string} */ (el.dataset.tLabel)]);
	});
	const inny = drugiJezyk();
	przyciskJezyka.textContent = TEKSTY[inny].wersjaJezykowa;
	przyciskJezyka.lang = inny;
	pokazMotyw();
	if (dane) {
		poleInicjalow.textContent = inicjaly(dane.imie);
		poleInicjalow.hidden = poleInicjalow.textContent === "";
	}
	poleInicjalow.setAttribute(
		"aria-label",
		`${poleInicjalow.textContent} – ${t.naGore}`,
	);
	if (dymek.textContent) dymek.textContent = t.wkrotce;
	if (dane) {
		const d = dane;
		document.title = `${d.logo} – ${t.tytul}`;
		const pola = {
			imie: d.imie,
			rola: d.rola[jezyk],
			oMnie: d.oMnie[jezyk],
		};
		kazdy("[data-pole]", (el) => {
			const wartosc = pola[/** @type {keyof typeof pola} */ (el.dataset.pole)];
			el.textContent = wartosc;
			// Puste pole w dane.json = jeszcze nieuzupełnione, więc go nie pokazujemy.
			el.hidden = wartosc === "";
		});
		kazdy("[data-link]", (el) => {
			const rodzaj = /** @type {keyof typeof d.kontakt} */ (el.dataset.link);
			const adres = d.kontakt[rodzaj];
			el.hidden = adres === "";
			if (rodzaj === "email") {
				el.setAttribute("href", `mailto:${adres}`);
				el.textContent = adres.toUpperCase();
			} else el.setAttribute("href", adres);
		});
	}
	pokazListe();
}

/** @type {ReturnType<typeof setTimeout> | undefined} */
let zegarDymka;

function schowajDymek() {
	clearTimeout(zegarDymka);
	// Tekst zostaje: bez niego dymek zwężałby się w trakcie znikania.
	dymek.classList.remove("widoczny");
}

kosmos.addEventListener("click", () => {
	clearTimeout(zegarDymka);
	dymek.textContent = TEKSTY[jezyk].wkrotce;
	dymek.classList.add("widoczny");
	zegarDymka = setTimeout(schowajDymek, CZAS_DYMKA_MS);
});

/** @param {boolean} otwarte */
function ustawMenu(otwarte) {
	hamburger.setAttribute("aria-expanded", String(otwarte));
}

hamburger.addEventListener("click", () => {
	ustawMenu(hamburger.getAttribute("aria-expanded") !== "true");
});

for (const link of menuLista.querySelectorAll("a")) {
	link.addEventListener("click", () => ustawMenu(false));
}

document.addEventListener("click", (e) => {
	if (!(e.target instanceof Node)) return;
	if (!kosmos.contains(e.target)) schowajDymek();
	if (!hamburger.contains(e.target) && !menuLista.contains(e.target))
		ustawMenu(false);
});

document.addEventListener("keydown", (e) => {
	if (e.key !== "Escape") return;
	schowajDymek();
	if (hamburger.getAttribute("aria-expanded") === "true") {
		ustawMenu(false);
		hamburger.focus();
	}
});

przyciskJezyka.addEventListener("click", () => {
	jezyk = drugiJezyk();
	zapamietaj(KLUCZ_JEZYKA, jezyk);
	pokaz();
});

/** @returns {import("../typy").Motyw} wersja, na którą przełączy przełącznik */
function drugiMotyw() {
	return document.documentElement.dataset.motyw === "ciemna"
		? "jasna"
		: "ciemna";
}

function pokazMotyw() {
	document.documentElement.dataset.motyw = wybierzMotyw(
		wybranyMotyw,
		systemCiemny.matches,
	);
	// Wygląd przełącznika zmienia CSS po data-motyw, tu tylko stan dla czytnika.
	przyciskMotywu.setAttribute(
		"aria-checked",
		String(document.documentElement.dataset.motyw === "ciemna"),
	);
}

przyciskMotywu.addEventListener("click", () => {
	wybranyMotyw = drugiMotyw();
	zapamietaj(KLUCZ_MOTYWU, wybranyMotyw);
	pokazMotyw();
});

// Gość bez własnego wyboru zmienia tryb systemu – strona idzie za nim.
systemCiemny.addEventListener("change", pokazMotyw);

pokaz();

try {
	const odpowiedz = await fetch("dane.json");
	if (!odpowiedz.ok) throw new Error(`dane.json: HTTP ${odpowiedz.status}`);
	dane = sprawdzDane(await odpowiedz.json());
} catch (blad) {
	bladDanych = true;
	console.error(blad);
}
pokaz();
document.documentElement.classList.remove("czeka");
