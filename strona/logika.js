// Logika bez DOM: wybór języka i wersji, inicjały, sprawdzenie danych, przygotowanie listy projektów.

/** @typedef {import("../typy").Jezyk} Jezyk */

/**
 * Zapamiętany wybór → język przeglądarki (polski → PL) → EN.
 * @param {string | null} zapamietany
 * @param {readonly string[]} jezykiPrzegladarki
 * @returns {Jezyk}
 */
export function wybierzJezyk(zapamietany, jezykiPrzegladarki) {
	if (zapamietany === "pl" || zapamietany === "en") return zapamietany;
	const pierwszy = jezykiPrzegladarki[0]?.toLowerCase() ?? "";
	return pierwszy === "pl" || pierwszy.startsWith("pl-") ? "pl" : "en";
}

/**
 * Zapamiętany wybór → tryb ciemny systemu → jasna.
 * @param {string | null} zapamietany
 * @param {boolean} systemCiemny
 * @returns {import("../typy").Motyw}
 */
export function wybierzMotyw(zapamietany, systemCiemny) {
	if (zapamietany === "jasna" || zapamietany === "ciemna") return zapamietany;
	return systemCiemny ? "ciemna" : "jasna";
}

/**
 * Pierwsze litery słów, wielkie: „Piotr Szostak” → „PS”.
 * @param {string} imie
 * @returns {string}
 */
export function inicjaly(imie) {
	return imie
		.split(/\s+/)
		.map((slowo) => slowo.charAt(0))
		.join("")
		.toUpperCase();
}

/**
 * @param {unknown} w
 * @param {string} sciezka
 * @returns {string}
 */
function napis(w, sciezka) {
	if (typeof w !== "string")
		throw new Error(`Złe dane: ${sciezka} ma być tekstem`);
	return w;
}

/**
 * @param {unknown} w
 * @param {string} sciezka
 * @returns {Record<string, unknown>}
 */
function obiekt(w, sciezka) {
	if (typeof w !== "object" || w === null || Array.isArray(w)) {
		throw new Error(`Złe dane: brak ${sciezka}`);
	}
	return /** @type {Record<string, unknown>} */ (w);
}

/**
 * @param {unknown} w
 * @param {string} sciezka
 */
function tekst(w, sciezka) {
	const t = obiekt(w, sciezka);
	napis(t.pl, `${sciezka}.pl`);
	napis(t.en, `${sciezka}.en`);
}

/**
 * Sprawdza zawartość `dane.json`; przy błędzie rzuca wyjątek ze wskazaniem pola.
 * @param {unknown} w
 * @returns {import("../typy").Dane}
 */
export function sprawdzDane(w) {
	const d = obiekt(w, "dane");
	napis(d.imie, "imie");
	napis(d.logo, "logo");
	tekst(d.rola, "rola");
	tekst(d.oMnie, "oMnie");
	const k = obiekt(d.kontakt, "kontakt");
	for (const pole of ["email", "github", "linkedin"])
		napis(k[pole], `kontakt.${pole}`);
	if (!Array.isArray(d.projekty))
		throw new Error("Złe dane: projekty mają być listą");
	d.projekty.forEach((p, i) => {
		const s = `projekty[${i}]`;
		const o = obiekt(p, s);
		napis(o.name, `${s}.name`);
		napis(o.lang, `${s}.lang`);
		tekst(o.desc, `${s}.desc`);
		if (!Array.isArray(o.tags))
			throw new Error(`Złe dane: ${s}.tags ma być listą`);
		o.tags.forEach((t, j) => {
			napis(t, `${s}.tags[${j}]`);
		});
		if (o.url !== undefined) napis(o.url, `${s}.url`);
		if (o.app !== undefined) napis(o.app, `${s}.app`);
	});
	return /** @type {import("../typy").Dane} */ (w);
}

// Planety przy numerach, w kolejności projektów; pliki w `grafiki/planety/` i `kosmos/grafiki/`.
export const PLANETY = [
	"mars-kanaly-1",
	"mars-kanaly-2",
	"wnetrze-ziemi",
	"jowisz-zorza",
	"pluton",
	"merkury",
	"wenus",
	"ziemia",
	"mars",
	"uran-sierp",
	"io",
	"kallisto",
	"mimas",
	"tytan",
	"ganimedes",
	"mars-1877-trouvelot",
	"jowisz-1880",
	"mars-1877-green",
	"tryton",
	"europa",
	"japet",
	"ksiezyc-1647",
	"ksiezyc-1645",
	"enceladus",
];

// Kolory planet i kart wersji kosmicznej, po kolei; używa ich też narzedzia/planety/piksele.mjs.
export const KOLORY = [
	"#46b4f7",
	"#b07cff",
	"#ffa44f",
	"#5fe0a0",
	"#ff7aa2",
	"#cdd5f2",
];

// Boki pikselowych planet, po kolei; używa ich też narzedzia/planety/piksele.mjs.
export const BOKI = [48, 44, 48, 38, 44, 42];

/**
 * @param {readonly import("../typy").Projekt[]} projekty
 * @param {Jezyk} jezyk
 * @returns {import("../typy").ProjektWidok[]}
 */
export function projektyDoWidoku(projekty, jezyk) {
	return projekty.map((p, i) => ({
		num: String(i + 1).padStart(2, "0"),
		name: p.name,
		lang: p.lang,
		desc: p.desc[jezyk],
		tags: p.tags.join(" · "),
		url: p.url ?? null,
		app: p.app ?? null,
		planeta: `grafiki/planety/${PLANETY[i % PLANETY.length]}.png`,
		piksele: `grafiki/${PLANETY[i % PLANETY.length]}.png`,
		bok: BOKI[i % BOKI.length],
		kolor: KOLORY[i % KOLORY.length],
	}));
}

// Promienie orbit od wewnętrznej, jako część największych, jakie mieszczą się w układzie;
// pierwsza lista dla jednej orbity, druga dla dwóch, trzecia dla trzech.
export const ORBITY = [
	[{ x: 0.85, y: 0.95 }],
	[
		{ x: 0.78, y: 0.9 },
		{ x: 1, y: 1 },
	],
	[
		{ x: 0.7, y: 0.71 },
		{ x: 0.94, y: 0.96 },
		{ x: 1, y: 1 },
	],
];

// Czasy krążenia w sekundach, te same co w kosmos.css: obieg na kolejnych orbitach i rytm wahań.
export const TEMPO = { planety: [75, 120, 165], rytm: 60 };

const WAHANIE_MAKS = 12;
// Największa zmiana prędkości planety jako część średniej jej orbity.
const ZMIANA_PREDKOSCI = 0.44;

/**
 * Numer orbity każdego projektu.
 * @param {number} n
 * @returns {number[]}
 */
function orbityProjektow(n) {
	if (n <= 3) return Array(n).fill(1);
	// Co druga planeta jest duża (CSS), więc duże trafiają na zewnątrz.
	if (n <= 8) return Array.from({ length: n }, (_, i) => (i % 2 === 0 ? 2 : 1));
	const srodkowa = Math.floor(n / 3);
	const orbity = Array(n).fill(0);
	let wolne = orbity.map((_, i) => i);
	[srodkowa - 1, srodkowa, n - 2 * srodkowa + 1].forEach((ile, o) => {
		for (let j = 0; j < ile; j++)
			orbity[wolne[Math.floor((j * wolne.length) / ile)]] = o + 1;
		wolne = wolne.filter((i) => orbity[i] === 0);
	});
	return orbity;
}

/**
 * Miejsca planet: na każdej orbicie kąty równo dookoła, w kolejności projektów; zewnętrzna
 * od góry, pozostałe przesunięte. Do tego własny rytm wahań każdej planety.
 * @param {number} n
 * @returns {import("../typy").Miejsce[]}
 */
export function rozklad(n) {
	const orbity = orbityProjektow(n);
	const ostatnia = Math.max(0, ...orbity);
	// Część kroku. Przy 7 projektach połowa stawiałaby stojące planety dwóch orbit na sobie.
	const przesuniecie = n === 7 ? 1 / 3 : 0.5;
	return orbity.map((orbita, i) => {
		const krok = 360 / orbity.filter((o) => o === orbita).length;
		const j = orbity.slice(0, i).filter((o) => o === orbita).length;
		const k = j + 1;
		// Pochodna sinusa: szybszy rytm musi mieć mniejszą amplitudę.
		const dozwolone =
			(ZMIANA_PREDKOSCI * 360 * TEMPO.rytm) /
			(2 * Math.PI * k * TEMPO.planety[orbita - 1]);
		return {
			orbita,
			kat: -90 + (j + (orbita === ostatnia ? 0 : przesuniecie)) * krok,
			k,
			faza: (137.5 * i) % 360,
			amplituda: Math.min(WAHANIE_MAKS, dozwolone),
		};
	});
}

/**
 * @typedef {object} Kamyk
 * @property {number} kat w radianach
 * @property {number} odchyl od orbity, -1 do 1 rozrzutu
 * @property {number} wielkosc indeks w `KAMYK.boki`
 */

/** @typedef {{ rx: number, ry: number }} Osie półosie orbity w px */

/**
 * @typedef {object} Wyglad
 * @property {number} coIle średni odstęp kamyków w px
 * @property {number} srednie udział średnich kamyków, 0–1
 * @property {number} duze udział największych; reszta to najmniejsze
 * @property {number} rozrzut część rozrzutu, na jaki jest miejsce, 0–1
 */

// Boki kwadratów w px, od najmniejszego; cień ma tylko największy.
export const KAMYK = { boki: [3, 4, 6], cien: 2 };

/** Orbity od wewnętrznej; kolory są w kosmos.css. @type {Wyglad[]} */
export const WYGLAD_ORBIT = [
	{ coIle: 9, srednie: 0.2, duze: 0.03, rozrzut: 0.7 },
	{ coIle: 17, srednie: 0.4, duze: 0.28, rozrzut: 1 },
	{ coIle: 30, srednie: 0.45, duze: 0.15, rozrzut: 0.5 },
];

/** Łuki na telefonie, na zmianę. @type {Wyglad[]} */
export const LUKI = [
	{ coIle: 11, srednie: 0.28, duze: 0.07, rozrzut: 0.8 },
	{ coIle: 14, srednie: 0.36, duze: 0.18, rozrzut: 1 },
	{ coIle: 17, srednie: 0.4, duze: 0.12, rozrzut: 0.7 },
];

// Pas planetoid; tu rozrzut to część półosi.
export const PAS = { ile: 130, srednie: 0.33, duze: 0.12, rozrzut: 0.08 };

/**
 * Rozrzut z ułamków złotego podziału, więc zawsze ten sam i bez skupisk.
 * @param {number} ile
 * @param {number} ziarno inne dla każdej orbity
 * @param {Pick<Wyglad, "srednie" | "duze">} udzialy
 * @returns {Kamyk[]}
 */
export function kamykiOrbity(ile, ziarno, { srednie, duze }) {
	return Array.from({ length: ile }, (_, i) => {
		const los = (/** @type {number} */ k) => ((i + 1 + 1000 * ziarno) * k) % 1;
		const wielkosc = los(0.56984);
		return {
			kat: los(0.618034) * 2 * Math.PI,
			odchyl: 2 * los(0.754878) - 1,
			wielkosc: wielkosc < duze ? 2 : wielkosc < duze + srednie ? 1 : 0,
		};
	});
}

/**
 * Miejsce względem środka orbity, w całych px.
 * @param {Kamyk} kamyk
 * @param {Osie & { dx: number, dy: number }} orbita `dx`, `dy` – największy odchył w px
 * @param {number} obrot w radianach
 */
export function miejsceKamyka({ kat, odchyl }, { rx, ry, dx, dy }, obrot) {
	return {
		x: Math.round(Math.cos(kat + obrot) * (rx + odchyl * dx)),
		y: Math.round(Math.sin(kat + obrot) * (ry + odchyl * dy)),
	};
}

/**
 * Obwód elipsy, przybliżenie Ramanujana.
 * @param {number} rx
 * @param {number} ry
 */
export function obwodElipsy(rx, ry) {
	return Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
}

const ROZRZUT_MAKS = 7;
const ODSTEP_PASOW = 8;

/**
 * Największy odchył kamyków w px, przy którym pasy sąsiednich orbit się nie stykają.
 * @param {readonly Osie[]} orbity od wewnętrznej
 */
export function rozrzutKamykow(orbity) {
	const przerwa = Math.min(
		...orbity
			.slice(1)
			.map((o, i) => Math.min(o.rx - orbity[i].rx, o.ry - orbity[i].ry)),
	);
	// Piksel zapasu na zaokrąglenie miejsc kamyków.
	const zajete = Math.max(...KAMYK.boki) + KAMYK.cien + ODSTEP_PASOW + 1;
	return Math.min(ROZRZUT_MAKS, Math.max(0, (przerwa - zajete) / 2));
}
