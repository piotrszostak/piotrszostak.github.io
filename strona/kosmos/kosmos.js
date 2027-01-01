// Wersja kosmiczna: wczytuje dane, ustawia słońce i planety na orbitach, obsługuje menu,
// karty projektów i autora oraz zmianę języka.

import {
	czasLuku,
	inicjaly,
	orbityUkladu,
	projektyDoWidoku,
	rozklad,
	WLASNE_ORBITY,
	WSPOLNE_ORBITY,
	wybierzJezyk,
} from "../logika.js";
import { TEKSTY } from "../teksty.js";
import {
	element,
	KLUCZ_JEZYKA,
	kazdy,
	podlaczMenu,
	wczytajDane,
	zapamietaj,
	zapamietane,
} from "../wspolne.js";
import { pokazGalaktyke } from "./galaktyka.js";
import { pokazKamyki } from "./kamyki.js";

/** @typedef {import("../../typy").Jezyk} Jezyk */

const naglowek = element("#naglowek", HTMLElement);
const menu = element("#menu", HTMLElement);
const przyciskAutora = element("#autor", HTMLButtonElement);
const krotkiNapis = element("#autor .krotko", HTMLElement);
const dlugiNapis = element("#autor .dlugo", HTMLElement);
const pozycjaOMnie = element("#menu-o-mnie", HTMLButtonElement);
const pozycjaProjekty = element("#menu-projekty", HTMLButtonElement);
const pozycjaKontakt = element("#menu-kontakt", HTMLButtonElement);
const przyciskJezyka = element("#jezyk", HTMLButtonElement);
const uklad = element("#uklad", HTMLElement);
const orbity = element("#orbity", HTMLElement);
const slonce = element("#slonce", HTMLButtonElement);
const planety = element("#planety", HTMLElement);
const warstwyTla = [
	element("#tlo", HTMLElement),
	element("#gwiazdy", HTMLElement),
];
const podpowiedz = element("#podpowiedz", HTMLElement);
const stopka = element("#stopka", HTMLElement);
const stopkaImie = element("#stopka-imie", HTMLElement);
const szablon = element("#szablon-planety", HTMLTemplateElement);
const karta = element("#karta", HTMLDialogElement);
const srodekKarty = element("#karta-srodek", HTMLElement);
const szablonTresci = element("#szablon-tresci", HTMLTemplateElement);

/** @type {import("../../typy").Dane | null} */
let dane = null;
/** @type {Jezyk} */
let jezyk = wybierzJezyk(zapamietane(KLUCZ_JEZYKA), navigator.languages ?? []);
let bladDanych = false;
/** Dostaje fokus po zamknięciu karty. @type {HTMLElement | null} */
let powrot = null;

/**
 * Fokus z widocznym wyróżnieniem także po kliknięciu myszą, gdy przeglądarka nie włącza
 * :focus-visible (opcji focusVisible w focus() nie znają wszystkie).
 * @param {HTMLElement} el
 * @param {FocusOptions} [opcje]
 */
function wskaz(el, opcje) {
	el.classList.add("wskazane");
	el.addEventListener("blur", () => el.classList.remove("wskazane"), {
		once: true,
	});
	el.focus(opcje);
}

/**
 * @param {HTMLElement} el
 * @param {import("../logika.js").Orbita} orbita
 */
function ustawOrbite(el, orbita) {
	el.style.setProperty("--orbita-x", String(orbita.x));
	el.style.setProperty("--orbita-y", String(orbita.y));
	el.style.setProperty("--przechyl", `${orbita.przechyl}deg`);
}

/** Bez ramki i tła: CSS liczy z niej tylko miejsce orbity. @param {string} klasa */
function nowaLinia(klasa) {
	const linia = document.createElement("div");
	linia.className = `orbita ${klasa}`;
	return linia;
}

/** Obracająca się planeta. @param {import("../../typy").ProjektWidok} p */
function nowaTarcza(p) {
	const tarcza = document.createElement("span");
	tarcza.className = "tarcza";
	tarcza.style.setProperty("--bok-rysunku", `${p.bok}px`);
	tarcza.style.backgroundImage = `url("${p.piksele}")`;
	return tarcza;
}

/** Orbita bierze kolor swojej wyróżnionej planety. @param {HTMLElement} miejsce */
function pokolorujOrbite(miejsce) {
	/** @type {HTMLElement | null} */
	const linia = orbity.querySelector(
		`.elipsa[data-orbita="${miejsce.dataset.orbita}"]`,
	);
	linia?.style.setProperty("--c", miejsce.style.getPropertyValue("--c"));
}

/** Ostatnie miejsce myszy w oknie. @type {{ x: number, y: number } | null} */
let mysz = null;

// Całe okno, nie same planety: inaczej po zjechaniu z planety zostaje stary punkt
// i podświetla się planeta, która akurat przez niego przelatuje.
window.addEventListener(
	"pointermove",
	(e) => {
		mysz = { x: e.clientX, y: e.clientY };
	},
	{ passive: true },
);
document.documentElement.addEventListener("pointerleave", () => {
	mysz = null;
});

/** Przenosi klasę .pod-mysza na planetę, która jest teraz pod myszą. */
function oznaczPodMysza() {
	const pod = mysz
		? (document.elementFromPoint(mysz.x, mysz.y)?.closest(".planeta") ?? null)
		: null;
	const dawna = planety.querySelector(".pod-mysza");
	if (pod === dawna) return;
	dawna?.classList.remove("pod-mysza");
	pod?.classList.add("pod-mysza");
	// Na tej samej orbicie może stać planeta z fokusem – orbita wraca do jej koloru.
	const miejsce = planety.querySelector(
		pod
			? ".miejsce:has(.pod-mysza)"
			: ".miejsce:has(.planeta:is(:focus-visible, .wskazane))",
	);
	if (miejsce instanceof HTMLElement) pokolorujOrbite(miejsce);
}

let pilnuje = false;

/** Planety lecą także pod myszą, więc sprawdza co chwilę, dopóki któraś jest wyróżniona. */
function pilnujWyroznienia() {
	if (pilnuje) return;
	oznaczPodMysza();
	pilnuje = ukryjZaslonieteNazwy();
	if (!pilnuje) return;
	setTimeout(() => {
		pilnuje = false;
		pilnujWyroznienia();
	}, 100);
}

/**
 * Nazwa planety schowanej pod wyróżnioną wystawałaby i wyglądała jak jej podpis.
 * @returns {boolean} czy jakaś planeta jest wyróżniona
 */
function ukryjZaslonieteNazwy() {
	// Tyle urosła tarcza wystaje poza pole planety i o tyle zsuwa się nazwa.
	const zapas = 24;
	const wszystkie = [...planety.querySelectorAll(".planeta")];
	// Kiedy planeta jest wyróżniona, decyduje CSS (mysz, fokus, szerokość okna).
	const wyroznione = wszystkie.filter(
		(p) => getComputedStyle(p).getPropertyValue("--powiekszenie") !== "",
	);
	const pola = wyroznione.map((p) => p.getBoundingClientRect());
	for (const planeta of wszystkie) {
		const nazwa = planeta.querySelector(".nazwa");
		const n = nazwa?.getBoundingClientRect();
		nazwa?.classList.toggle(
			"zaslonieta",
			n !== undefined &&
				!wyroznione.includes(planeta) &&
				pola.some(
					(pole) =>
						n.right > pole.left - zapas &&
						n.left < pole.right + zapas &&
						n.bottom > pole.top - zapas &&
						n.top < pole.bottom + zapas,
				),
		);
	}
	return wyroznione.length > 0;
}

/** @param {import("../../typy").Dane} d */
function zbudujUklad(d) {
	slonce.disabled = d.imie.trim() === "";
	const miejsca = rozklad(d.projekty.length);
	const orbityPlanet = orbityUkladu(d.projekty.length);
	uklad.dataset.orbity = orbityPlanet === WSPOLNE_ORBITY ? "wspolne" : "wlasne";
	uklad.style.setProperty("--ile", String(d.projekty.length));
	// Dwa zestawy orbit, CSS pokazuje jeden: elipsy w szerokim oknie, łuk każdej planety w wąskim.
	const linie = [
		nowaLinia("pas"),
		...orbityPlanet.map((orbita, i) => {
			const linia = nowaLinia("elipsa");
			linia.dataset.orbita = String(i + 1);
			ustawOrbite(linia, orbita);
			return linia;
		}),
		...miejsca.map((_, i) => {
			const linia = nowaLinia("luk");
			// Odcień jak elipsa o tym numerze; odcieni jest tyle, ile własnych orbit.
			linia.dataset.orbita = String((i % WLASNE_ORBITY.length) + 1);
			linia.style.setProperty("--i", String(i));
			linia.style.setProperty("--czas", String(czasLuku(i)));
			// Jak na komputerze, 15 skoków na sekundę, dla wszystkich łuków w tych samych chwilach.
			linia.style.setProperty("--skoki", String(15 * czasLuku(i)));
			return linia;
		}),
	];
	const plotno = document.createElement("canvas");
	const dysk = document.createElement("div");
	dysk.className = "galaktyka";
	const niebo = document.createElement("canvas");
	niebo.className = "galaktyka-plotno";
	orbity.replaceChildren(niebo, dysk, ...linie, plotno);
	pokazGalaktyke(dysk, niebo);
	// Nazwy, grafiki i podpisy planet nie zależą od języka, więc układ powstaje raz.
	planety.replaceChildren(
		...projektyDoWidoku(d.projekty, jezyk).map((p, i) => {
			const kopia = /** @type {DocumentFragment} */ (
				szablon.content.cloneNode(true)
			);
			const w = (/** @type {string} */ s) =>
				/** @type {HTMLElement} */ (kopia.querySelector(s));
			const miejsce = w(".miejsce");
			ustawOrbite(miejsce, orbityPlanet[miejsca[i].orbita - 1]);
			miejsce.dataset.orbita = String(miejsca[i].orbita);
			miejsce.dataset.tempo = String(miejsca[i].tempo);
			miejsce.style.setProperty("--c", p.kolor);
			miejsce.style.setProperty("--i", String(i));
			// Także tu, bo z rozmiaru tarczy liczy się położenie nazwy.
			miejsce.style.setProperty("--bok-rysunku", `${p.bok}px`);
			const { kat, k, faza, amplituda } = miejsca[i];
			miejsce.style.setProperty("--kat", `${kat}deg`);
			miejsce.style.setProperty("--k", String(k));
			miejsce.style.setProperty("--faza", `${faza}deg`);
			miejsce.style.setProperty("--amplituda", `${amplituda}deg`);
			w(".planeta-obraz").append(nowaTarcza(p));
			w(".nazwa").textContent = p.name;
			w(".lang").textContent = p.lang;
			if (p.tags) w(".tagi").textContent = p.tags;
			else w(".tagi").remove();
			w(".podpis").id = `podpis-${i}`;
			const planeta = w(".planeta");
			planeta.setAttribute("aria-describedby", `podpis-${i}`);
			planeta.addEventListener("focus", () => pokolorujOrbite(miejsce));
			planeta.addEventListener("click", () => otworzProjekt(i, planeta));
			return kopia;
		}),
	);
	const przerysuj = pokazKamyki(uklad, linie, plotno);
	const odswiez = () => {
		przerysuj();
		requestAnimationFrame(pilnujWyroznienia);
	};
	for (const zdarzenie of ["focusin", "focusout"])
		planety.addEventListener(zdarzenie, odswiez);
	for (const zdarzenie of /** @type {const} */ (["pointerover", "pointerout"]))
		planety.addEventListener(zdarzenie, (e) => {
			// Bez relatedTarget wskaźnik wyszedł poza okno.
			mysz =
				zdarzenie === "pointerout" && !e.relatedTarget
					? null
					: { x: e.clientX, y: e.clientY };
			oznaczPodMysza();
			odswiez();
		});
}

/**
 * @typedef {object} Tresc
 * @property {HTMLElement} obraz
 * @property {string} tytul
 * @property {string} [lang]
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
	artykul.hidden = true;
	w(".planeta-obraz").append(tresc.obraz);
	w("h2").id = `tytul-${j}-${klucz}`;
	w("h2").textContent = tresc.tytul;
	for (const pole of /** @type {const} */ (["lang", "rola", "opis", "tagi"])) {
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
			srodekKarty.append(
				zbudujTresc(j, i, {
					obraz: nowaTarcza(p),
					tytul: p.name,
					lang: p.lang,
					opis: p.desc,
					tagi: p.tags,
					przyciski,
				}),
			);
		});
		const obraz = document.createElement("img");
		obraz.alt = "";
		obraz.src = "grafiki/slonce.png";
		srodekKarty.append(
			zbudujTresc(j, "slonce", {
				obraz,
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
		tresc.toggleAttribute("hidden", tresc.id !== `tresc-${jezyk}-${klucz}`);
	karta.setAttribute("aria-labelledby", `tytul-${jezyk}-${klucz}`);
}

function otworzKarte() {
	// Strona pod kartą traci pasek przewijania – bez tego odstępu układ by drgnął.
	document.documentElement.style.setProperty(
		"--pasek-przewijania",
		`${window.innerWidth - document.documentElement.clientWidth}px`,
	);
	karta.showModal();
	srodekKarty.scrollTop = 0;
}

/**
 * @param {number} i
 * @param {HTMLElement} planeta
 */
function otworzProjekt(i, planeta) {
	if (!dane) return;
	powrot = planeta;
	karta.style.setProperty(
		"--c",
		projektyDoWidoku(dane.projekty, jezyk)[i].kolor,
	);
	// Planeta w karcie obraca się w tempie klikniętej.
	const tarcza = /** @type {HTMLElement} */ (planeta.querySelector(".tarcza"));
	karta.style.setProperty(
		"--czas-obrotu",
		getComputedStyle(tarcza).animationDuration,
	);
	pokazTresc(i);
	otworzKarte();
}

/** @param {HTMLElement} przycisk */
function otworzSlonce(przycisk) {
	if (!dane) return;
	powrot = przycisk;
	karta.style.setProperty("--c", "var(--zolty)");
	pokazTresc("slonce");
	otworzKarte();
}

function otworzKontakt() {
	otworzSlonce(przyciskAutora);
	const link = karta.querySelector(".tresc:not([hidden]) .przyciski a");
	if (link instanceof HTMLElement) wskaz(link);
}

function pokazPierwszaPlanete() {
	const planeta = planety.querySelector(".planeta");
	if (!(planeta instanceof HTMLElement)) return;
	wskaz(planeta, { preventScroll: true });
	const bezRuchu = matchMedia("(prefers-reduced-motion: reduce)").matches;
	planeta.scrollIntoView({
		block: "nearest",
		behavior: bezRuchu ? "auto" : "smooth",
	});
}

/** Zostają tylko pozycje, które mają co otworzyć; bez żadnej znika całe menu. */
function pokazMenu() {
	przyciskAutora.disabled = dane === null;
	if (dane) {
		pozycjaOMnie.hidden = slonce.disabled;
		pozycjaKontakt.hidden = slonce.disabled;
		pozycjaProjekty.hidden = dane.projekty.length === 0;
	}
	menu.hidden = bladDanych || (pozycjaOMnie.hidden && pozycjaProjekty.hidden);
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
	slonce.setAttribute("aria-label", `${t.slonce} – ${t.oAutorze}`);
	if (dane) {
		// Przy pustej wartości zostaje napis z HTML – przycisk otwiera menu, więc nie może być pusty.
		const litery = inicjaly(dane.imie);
		if (litery) krotkiNapis.textContent = litery;
		if (dane.logo) dlugiNapis.textContent = dane.logo.toUpperCase();
		document.title = `${dane.logo} – ${t.tytulKosmosu}`;
		naglowek.textContent = `${dane.imie} – ${t.tytulKosmosu}`;
		stopkaImie.textContent = dane.imie;
		stopka.hidden = dane.imie.trim() === "";
	} else {
		document.title = `Portfolio – ${t.tytulKosmosu}`;
	}
	pokazMenu();
	if (bladDanych) podpowiedz.textContent = t.blad;
	else if (dane?.projekty.length === 0) podpowiedz.textContent = t.pusto;
	else podpowiedz.textContent = t.podpowiedz;
}

przyciskJezyka.addEventListener("click", () => {
	jezyk = jezyk === "pl" ? "en" : "pl";
	zapamietaj(KLUCZ_JEZYKA, jezyk);
	pokaz();
});

slonce.addEventListener("click", () => otworzSlonce(slonce));

podlaczMenu(przyciskAutora, element("#menu-lista", HTMLElement));
// Po zamknięciu karty fokus wraca na PS, bo pozycja menu jest już schowana.
pozycjaOMnie.addEventListener("click", () => otworzSlonce(przyciskAutora));
pozycjaProjekty.addEventListener("click", pokazPierwszaPlanete);
pozycjaKontakt.addEventListener("click", otworzKontakt);

element("#zamknij", HTMLButtonElement).addEventListener("click", () =>
	karta.close(),
);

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

// Położenie myszy od -1 do 1 od środka okna; przesunięcie warstw tła liczy CSS.
let myszX = 0;
let myszY = 0;
let klatkaCzeka = false;
window.addEventListener(
	"pointermove",
	(e) => {
		if (e.pointerType !== "mouse" || karta.open) return;
		myszX = (2 * e.clientX) / window.innerWidth - 1;
		myszY = (2 * e.clientY) / window.innerHeight - 1;
		if (klatkaCzeka) return;
		klatkaCzeka = true;
		requestAnimationFrame(() => {
			klatkaCzeka = false;
			for (const warstwa of warstwyTla) {
				warstwa.style.setProperty("--mysz-x", myszX.toFixed(3));
				warstwa.style.setProperty("--mysz-y", myszY.toFixed(3));
			}
		});
	},
	{ passive: true },
);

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
