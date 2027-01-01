// Wersja jasna: wczytuje dane, wypełnia stronę w wybranym języku, obsługuje menu
// i przełączniki języka i kolorów.

import {
	inicjaly,
	projektyDoWidoku,
	wybierzJezyk,
	wybierzMotyw,
} from "./logika.js";
import { TEKSTY } from "./teksty.js";
import {
	element,
	KLUCZ_JEZYKA,
	kazdy,
	podlaczMenu,
	wczytajDane,
	zapamietaj,
	zapamietane,
} from "./wspolne.js";

/** @typedef {import("../typy").Jezyk} Jezyk */

const KLUCZ_MOTYWU = "motyw"; // ten klucz i KLUCZ_JEZYKA czyta też skrypt w <head> index.html

const lista = element("#lista", HTMLElement);
const szablon = element("#szablon-projektu", HTMLTemplateElement);
const przyciskInicjalow = element("#inicjaly", HTMLButtonElement);
const krotkiNapis = element("#inicjaly .krotko", HTMLElement);
const dlugiNapis = element("#inicjaly .dlugo", HTMLElement);
const przyciskJezyka = element("#jezyk", HTMLButtonElement);
const przyciskMotywu = element("#motyw", HTMLButtonElement);

/** @type {import("../typy").Dane | null} */
let dane = null;
/** @type {Jezyk} */
let jezyk = wybierzJezyk(zapamietane(KLUCZ_JEZYKA), navigator.languages ?? []);
let wybranyMotyw = zapamietane(KLUCZ_MOTYWU);
const systemCiemny = matchMedia("(prefers-color-scheme: dark)");
let bladDanych = false;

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

function pokaz() {
	const t = TEKSTY[jezyk];
	// Wygląd przełącznika zmienia CSS po lang, aria-checked to stan dla czytnika.
	document.documentElement.lang = jezyk;
	przyciskJezyka.setAttribute("aria-checked", String(jezyk === "en"));
	kazdy("[data-t]", (el) => {
		el.textContent = t[/** @type {string} */ (el.dataset.t)];
	});
	kazdy("[data-t-label]", (el) => {
		el.setAttribute("aria-label", t[/** @type {string} */ (el.dataset.tLabel)]);
	});
	pokazMotyw();
	if (dane) {
		const d = dane;
		// Przy pustej wartości zostaje napis z HTML – przycisk otwiera menu, więc nie może zniknąć.
		const litery = inicjaly(d.imie);
		if (litery) krotkiNapis.textContent = litery;
		const nazwisko = d.logo.toUpperCase();
		if (nazwisko) {
			dlugiNapis.textContent = nazwisko;
			przyciskInicjalow.style.setProperty("--liter", String(nazwisko.length));
		}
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

podlaczMenu(przyciskInicjalow, element("#menu-lista", HTMLElement));

// Duży napis schowany pod nagłówkiem: PS zmienia się w nazwisko (wygląd: CSS, tylko szeroki
// ekran). Zapas u dołu sprawia, że napis pod dolnym brzegiem okna nie liczy się jako schowany.
const wysokoscNaglowka = element(".naglowek", HTMLElement).offsetHeight;
new IntersectionObserver(
	(wpisy) => {
		for (const { isIntersecting, boundingClientRect } of wpisy) {
			// Zerowa wysokość: napisu nie ma wcale, bo w danych brakuje imienia.
			przyciskInicjalow.classList.toggle(
				"nazwisko",
				!isIntersecting && boundingClientRect.height > 0,
			);
		}
	},
	{ rootMargin: `-${wysokoscNaglowka}px 0px 100000px 0px` },
).observe(element("#top h1", HTMLElement));

przyciskJezyka.addEventListener("click", () => {
	jezyk = jezyk === "pl" ? "en" : "pl";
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
	dane = await wczytajDane("dane.json");
} catch (blad) {
	bladDanych = true;
	console.error(blad);
}
pokaz();
document.documentElement.classList.remove("czeka");
