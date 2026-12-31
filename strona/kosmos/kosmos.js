// Wersja kosmiczna: wczytuje dane, ustawia słońce i planety na orbitach, obsługuje karty
// projektów i autora oraz zmianę języka.

import {
	inicjaly,
	ORBITY,
	projektyDoWidoku,
	rozklad,
	sasiedni,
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
const karta = element("#karta", HTMLDialogElement);
const srodekKarty = element("#karta-srodek", HTMLElement);
const tresciProjektow = element("#tresci-projektow", HTMLElement);
const tresciSlonca = element("#tresci-slonca", HTMLElement);
const strzalki = element("#strzalki", HTMLElement);
const licznik = element("#licznik", HTMLElement);
const ogloszenie = element("#ogloszenie", HTMLElement);
const szablonTresci = element("#szablon-tresci", HTMLTemplateElement);

/** @type {import("../../typy").Dane | null} */
let dane = null;
/** @type {Jezyk} */
let jezyk = wybierzJezyk(zapamietane(KLUCZ_JEZYKA), navigator.languages ?? []);
let bladDanych = false;
/** Projekt pokazany w karcie; null, gdy to karta słońca. @type {number | null} */
let pokazany = null;
/** Dostaje fokus po zamknięciu karty. @type {HTMLElement | null} */
let powrot = null;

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
	uklad.style.setProperty("--ile", String(d.projekty.length));
	// Dwa zestawy linii, CSS pokazuje jeden: elipsy w szerokim oknie, łuk każdej planety w wąskim.
	orbity.replaceChildren(
		...promienie.map((promien) => {
			const linia = document.createElement("div");
			linia.className = "orbita elipsa";
			ustawOrbite(linia, promien);
			return linia;
		}),
		...miejsca.map((_, i) => {
			const linia = document.createElement("div");
			linia.className = "orbita luk";
			linia.style.setProperty("--i", String(i));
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
			miejsce.style.setProperty("--i", String(i));
			miejsce.style.setProperty("--kat", `${miejsca[i].kat}deg`);
			// Gęstość 0,5x: przeglądarka sama pokazuje plik dokładnie dwa razy większy.
			/** @type {HTMLImageElement} */ (w("img")).srcset = `${p.piksele} 0.5x`;
			w(".nazwa").textContent = p.name;
			w(".planeta").addEventListener("click", () => otworzProjekt(i));
			return kopia;
		}),
	);
}

/**
 * @typedef {object} Tresc
 * @property {string} obraz wartość srcset
 * @property {string} [numer]
 * @property {string} tytul
 * @property {string} [rola]
 * @property {string} opis
 * @property {string} [tagi]
 * @property {{ napis: string, adres: string, etykieta?: string, glowny?: boolean }[]} przyciski
 */

/**
 * @param {Jezyk} j
 * @param {number | "slonce"} klucz
 * @param {Tresc} tresc
 */
function zbudujTresc(j, klucz, tresc) {
	const kopia = /** @type {DocumentFragment} */ (
		szablonTresci.content.cloneNode(true)
	);
	const w = (/** @type {string} */ s) =>
		/** @type {HTMLElement} */ (kopia.querySelector(s));
	const artykul = w(".tresc");
	artykul.id = `tresc-${j}-${klucz}`;
	artykul.lang = j;
	artykul.inert = true;
	/** @type {HTMLImageElement} */ (w("img")).srcset = tresc.obraz;
	w("h2").id = `tytul-${j}-${klucz}`;
	w("h2").textContent = tresc.tytul;
	for (const pole of /** @type {const} */ (["numer", "rola", "opis", "tagi"])) {
		if (tresc[pole]) w(`.${pole}`).textContent = tresc[pole];
		else w(`.${pole}`).remove();
	}
	w(".przyciski").append(
		...tresc.przyciski.map(({ napis, adres, etykieta, glowny }) => {
			const link = document.createElement("a");
			link.className = glowny ? "pbtn" : "pbtn ghost";
			link.href = adres;
			link.textContent = napis;
			if (etykieta) link.setAttribute("aria-label", etykieta);
			return link;
		}),
	);
	if (tresc.przyciski.length === 0) w(".przyciski").remove();
	return kopia;
}

/** @param {import("../../typy").Dane} d */
function zbudujKarty(d) {
	const { email, github, linkedin } = d.kontakt;
	const kontakt = [
		{ napis: "GITHUB", adres: github },
		{ napis: email.toUpperCase(), adres: email && `mailto:${email}` },
		{ napis: "LINKEDIN", adres: linkedin },
	].filter(({ adres }) => adres !== "");
	for (const j of /** @type {const} */ (["pl", "en"])) {
		const t = TEKSTY[j];
		projektyDoWidoku(d.projekty, j).forEach((p, i) => {
			const przyciski = [];
			if (p.app)
				przyciski.push({
					napis: t.otworz,
					adres: p.app,
					etykieta: `${t.otworzNazwa} ${p.name}`,
					glowny: true,
				});
			if (p.url)
				przyciski.push({
					napis: "GITHUB",
					adres: p.url,
					etykieta: `GITHUB: ${p.name}`,
				});
			tresciProjektow.append(
				zbudujTresc(j, i, {
					obraz: `${p.piksele} 0.5x`,
					numer: `${t.planeta} ${p.num} · ${p.lang}`,
					tytul: p.name,
					opis: p.desc,
					tagi: p.tags,
					przyciski,
				}),
			);
		});
		tresciSlonca.append(
			zbudujTresc(j, "slonce", {
				obraz: "grafiki/slonce.png",
				tytul: d.imie,
				rola: d.rola[j],
				opis: d.oMnie[j],
				przyciski: kontakt,
			}),
		);
	}
}

/** @param {number | "slonce"} klucz */
function pokazTresc(klucz) {
	for (const tresc of karta.querySelectorAll(".tresc"))
		tresc.toggleAttribute("inert", tresc.id !== `tresc-${jezyk}-${klucz}`);
	karta.setAttribute("aria-labelledby", `tytul-${jezyk}-${klucz}`);
	tresciSlonca.hidden = klucz !== "slonce";
	tresciProjektow.hidden = klucz === "slonce";
	srodekKarty.scrollTop = 0;
}

/**
 * @param {import("../../typy").Dane} d
 * @param {number} i
 */
function pokazProjekt(d, i) {
	const p = projektyDoWidoku(d.projekty, jezyk)[i];
	pokazany = i;
	powrot = /** @type {HTMLElement[]} */ ([
		...planety.querySelectorAll(".planeta"),
	])[i];
	karta.style.setProperty("--c", p.kolor);
	licznik.textContent = `${i + 1} / ${d.projekty.length}`;
	pokazTresc(i);
}

function otworzKarte() {
	ogloszenie.textContent = "";
	// Strona pod kartą traci pasek przewijania – bez tego odstępu układ by drgnął.
	document.documentElement.style.setProperty(
		"--pasek-przewijania",
		`${window.innerWidth - document.documentElement.clientWidth}px`,
	);
	karta.showModal();
	srodekKarty.scrollTop = 0;
}

/** @param {number} i */
function otworzProjekt(i) {
	if (!dane) return;
	strzalki.hidden = dane.projekty.length < 2;
	pokazProjekt(dane, i);
	otworzKarte();
}

/** @param {HTMLElement} przycisk */
function otworzSlonce(przycisk) {
	if (!dane) return;
	pokazany = null;
	powrot = przycisk;
	karta.style.setProperty("--c", "var(--zolty)");
	strzalki.hidden = true;
	pokazTresc("slonce");
	otworzKarte();
}

/** @param {1 | -1} krok */
function przejdz(krok) {
	if (!dane || pokazany === null || dane.projekty.length < 2) return;
	const i = sasiedni(pokazany, krok, dane.projekty.length);
	pokazProjekt(dane, i);
	// Samej podmiany widocznej treści czytnik nie odczyta.
	ogloszenie.textContent = `${TEKSTY[jezyk].planeta} ${i + 1}: ${dane.projekty[i].name}`;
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
	poleInicjalow.setAttribute(
		"aria-label",
		`${poleInicjalow.textContent?.trim()} – ${t.oAutorze}`,
	);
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

slonce.addEventListener("click", () => otworzSlonce(slonce));
poleInicjalow.addEventListener("click", () => otworzSlonce(poleInicjalow));
element("#zamknij", HTMLButtonElement).addEventListener("click", () =>
	karta.close(),
);
element("#poprzedni", HTMLButtonElement).addEventListener("click", () =>
	przejdz(-1),
);
element("#nastepny", HTMLButtonElement).addEventListener("click", () =>
	przejdz(1),
);

karta.addEventListener("keydown", (e) => {
	// Alt + strzałka to „wstecz” i „dalej” w przeglądarce.
	if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
	if (e.key === "ArrowLeft") przejdz(-1);
	else if (e.key === "ArrowRight") przejdz(1);
});

// Celem na tle jest sam <dialog>. Po przeciągnięciu przez brzeg karty „click” też trafia
// w <dialog>, dlatego liczy się miejsce wciśnięcia i puszczenia.
let wcisnieteNaTle = false;
let puszczoneNaTle = false;
karta.addEventListener("pointerdown", (e) => {
	wcisnieteNaTle = e.target === karta;
});
karta.addEventListener("pointerup", (e) => {
	puszczoneNaTle = e.target === karta;
});
karta.addEventListener("click", (e) => {
	if (e.target === karta && wcisnieteNaTle && puszczoneNaTle) karta.close();
});
karta.addEventListener("close", () => powrot?.focus());

pokaz();

try {
	dane = await wczytajDane("../dane.json");
	zbudujUklad(dane);
	zbudujKarty(dane);
} catch (blad) {
	bladDanych = true;
	console.error(blad);
}
pokaz();
document.documentElement.classList.remove("czeka");
