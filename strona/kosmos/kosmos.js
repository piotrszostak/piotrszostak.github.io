// Wersja kosmiczna: wczytuje dane, ustawia słońce i planety na orbitach, obsługuje zmianę języka.

import {
	inicjaly,
	ORBITY,
	projektyDoWidoku,
	rozklad,
	wybierzJezyk,
} from "../logika.js";
import { TEKSTY } from "../teksty.js";
import {
	element,
	KLUCZ_JEZYKA,
	kazdy,
	wczytajDane,
	zapamietaj,
	zapamietane,
} from "../wspolne.js";

/** @typedef {import("../../typy").Jezyk} Jezyk */

const naglowek = element("#naglowek", HTMLElement);
const poleInicjalow = element("#inicjaly", HTMLButtonElement);
const przyciskJezyka = element("#jezyk", HTMLButtonElement);
const uklad = element("#uklad", HTMLElement);
const orbity = element("#orbity", HTMLElement);
const slonce = element("#slonce", HTMLButtonElement);
const planety = element("#planety", HTMLElement);
const podpowiedz = element("#podpowiedz", HTMLElement);
const szablon = element("#szablon-planety", HTMLTemplateElement);

/** @type {import("../../typy").Dane | null} */
let dane = null;
/** @type {Jezyk} */
let jezyk = wybierzJezyk(zapamietane(KLUCZ_JEZYKA), navigator.languages ?? []);
let bladDanych = false;

/** @returns {Jezyk} język, na który przełączy przycisk */
function drugiJezyk() {
	return jezyk === "pl" ? "en" : "pl";
}

/**
 * @param {HTMLElement} el
 * @param {{ x: number, y: number }} orbita
 */
function ustawOrbite(el, orbita) {
	el.style.setProperty("--orbita-x", String(orbita.x));
	el.style.setProperty("--orbita-y", String(orbita.y));
}

/** @param {import("../../typy").Dane} d */
function zbudujUklad(d) {
	const slowa = d.imie.split(/\s+/).filter(Boolean);
	slonce.disabled = slowa.length === 0;
	if (slowa.length > 0) slonce.removeAttribute("aria-label");
	slonce.replaceChildren(
		...slowa.flatMap((slowo) => {
			const span = document.createElement("span");
			span.textContent = slowo.toUpperCase();
			return [span, " "]; // spacja, żeby czytnik nie skleił słów
		}),
	);

	const miejsca = rozklad(d.projekty.length);
	const ile = Math.max(0, ...miejsca.map((m) => m.orbita));
	uklad.dataset.orbity = String(ile);
	const promienie = ile > 0 ? ORBITY[ile - 1] : [];
	orbity.replaceChildren(
		...promienie.map((promien) => {
			const linia = document.createElement("div");
			linia.className = "orbita";
			ustawOrbite(linia, promien);
			return linia;
		}),
	);
	// Nazwy i grafiki planet nie zależą od języka, więc układ powstaje raz.
	planety.replaceChildren(
		...projektyDoWidoku(d.projekty, jezyk).map((p, i) => {
			const kopia = /** @type {DocumentFragment} */ (
				szablon.content.cloneNode(true)
			);
			const w = (/** @type {string} */ s) =>
				/** @type {HTMLElement} */ (kopia.querySelector(s));
			const miejsce = w(".miejsce");
			ustawOrbite(miejsce, promienie[miejsca[i].orbita - 1]);
			miejsce.style.setProperty("--kat", `${miejsca[i].kat}deg`);
			// Gęstość 0,5x: przeglądarka sama pokazuje plik dokładnie dwa razy większy.
			/** @type {HTMLImageElement} */ (w("img")).srcset = `${p.piksele} 0.5x`;
			w(".nazwa").textContent = p.name;
			return kopia;
		}),
	);
}

function pokaz() {
	const t = TEKSTY[jezyk];
	document.documentElement.lang = jezyk;
	kazdy("[data-t]", (el) => {
		el.textContent = t[/** @type {string} */ (el.dataset.t)];
	});
	const inny = drugiJezyk();
	przyciskJezyka.textContent = TEKSTY[inny].nazwaJezyka;
	przyciskJezyka.lang = inny;
	if (slonce.disabled) slonce.setAttribute("aria-label", t.slonce);
	if (dane) {
		poleInicjalow.textContent = inicjaly(dane.imie);
		document.title = `${dane.logo} – ${t.tytulKosmosu}`;
		naglowek.textContent = `${dane.imie} – ${t.tytulKosmosu}`;
	} else {
		document.title = `Portfolio – ${t.tytulKosmosu}`;
	}
	// Bez danych nie ma karty autora, którą ten przycisk otwiera.
	poleInicjalow.hidden = bladDanych || poleInicjalow.textContent === "";
	if (bladDanych) podpowiedz.textContent = t.blad;
	else if (dane?.projekty.length === 0) podpowiedz.textContent = t.pusto;
	else podpowiedz.textContent = t.podpowiedz;
}

przyciskJezyka.addEventListener("click", () => {
	jezyk = drugiJezyk();
	zapamietaj(KLUCZ_JEZYKA, jezyk);
	pokaz();
});

pokaz();

try {
	dane = await wczytajDane("../dane.json");
	zbudujUklad(dane);
} catch (blad) {
	bladDanych = true;
	console.error(blad);
}
pokaz();
document.documentElement.classList.remove("czeka");
