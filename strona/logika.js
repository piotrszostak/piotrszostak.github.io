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

/**
 * Promienie jako część największych, jakie mieszczą się w układzie, i przechylenie w stopniach
 * zgodnie z zegarem.
 * @typedef {{ x: number, y: number, przechyl: number }} Orbita
 */

/** Do 8 projektów każda planeta ma swoją, w kolejności projektów. @type {Orbita[]} */
export const WLASNE_ORBITY = [
	{ x: 1, y: 0.93, przechyl: -3 },
	{ x: 0.72, y: 0.95, przechyl: 5 },
	{ x: 0.88, y: 0.96, przechyl: 4 },
	{ x: 0.8, y: 0.93, przechyl: -6 },
	{ x: 0.95, y: 0.91, przechyl: 3.5 },
	{ x: 0.69, y: 0.95, przechyl: -2 },
	{ x: 0.98, y: 0.97, przechyl: 1.5 },
	{ x: 0.76, y: 0.92, przechyl: 2.5 },
];

/** Od 9 projektów trzy dla wszystkich planet, od wewnętrznej. @type {Orbita[]} */
export const WSPOLNE_ORBITY = [
	{ x: 0.7, y: 0.71, przechyl: 0 },
	{ x: 0.94, y: 0.96, przechyl: 0 },
	{ x: 1, y: 1, przechyl: 0 },
];

/** @param {number} n */
export function orbityUkladu(n) {
	return n <= WLASNE_ORBITY.length ? WLASNE_ORBITY.slice(0, n) : WSPOLNE_ORBITY;
}

// Czasy w sekundach, te same co w kosmos.css: okrążenie w kolejnych tempach i rytm wahań.
export const TEMPO = { planety: [600 / 9, 75, 600 / 7, 120, 165], rytm: 60 };

// Tempo planet na kolejnych wspólnych orbitach.
const TEMPO_WSPOLNYCH = [2, 4, 5];

/**
 * Tempo i kąt startu planet na własnych orbitach, osobno dla 1–8 projektów. Znalezione
 * losowym szukaniem tak, żeby planety mijały się pojedynczo; po zmianie orbit albo wahań
 * trzeba szukać od nowa (pilnuje tego test mijania).
 * @type {[tempo: number, kat: number][][]}
 */
const STARTY = [
	[[4, -90]],
	[
		[4, -90],
		[3, 85],
	],
	[
		[4, -90],
		[1, 2],
		[3, 164],
	],
	[
		[4, -93],
		[1, 139],
		[3, -127],
		[3, -44],
	],
	[
		[4, -85],
		[1, -126],
		[3, 24],
		[3, 107],
		[4, 71],
	],
	[
		[4, -115],
		[1, -174],
		[3, -96],
		[3, 0],
		[4, 40],
		[1, 55],
	],
	[
		[4, -108],
		[3, 128],
		[3, 2],
		[3, -77],
		[4, 45],
		[1, -166],
		[4, 150],
	],
	[
		[4, -51],
		[3, -148],
		[3, 64],
		[1, 92],
		[3, -13],
		[3, 141],
		[4, 151],
		[3, -75],
	],
];

const WAHANIE_MAKS = { wlasne: 6, wspolne: 12 };
// Największa zmiana prędkości planety jako część średniej jej orbity.
const ZMIANA_PREDKOSCI = 0.44;

/**
 * Własny rytm wahań planety.
 * @param {number} i
 * @param {number} k
 * @param {number} tempo
 * @param {number} maks
 */
function wahanie(i, k, tempo, maks) {
	// Pochodna sinusa: szybszy rytm musi mieć mniejszą amplitudę.
	const dozwolone =
		(ZMIANA_PREDKOSCI * 360 * TEMPO.rytm) /
		(2 * Math.PI * k * TEMPO.planety[tempo - 1]);
	return {
		k,
		faza: (137.5 * i) % 360,
		amplituda: Math.min(maks, dozwolone),
	};
}

/**
 * Numer wspólnej orbity każdego projektu.
 * @param {number} n co najmniej 9
 * @returns {number[]}
 */
function orbityProjektow(n) {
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
 * Miejsca planet. Na wspólnych orbitach kąty równo dookoła, w kolejności projektów;
 * zewnętrzna od góry, pozostałe przesunięte o pół kroku.
 * @param {number} n
 * @returns {import("../typy").Miejsce[]}
 */
export function rozklad(n) {
	if (n === 0) return [];
	if (n <= WLASNE_ORBITY.length)
		return STARTY[n - 1].map(([tempo, kat], i) => ({
			orbita: i + 1,
			tempo,
			kat,
			...wahanie(i, 1 + (i % 3), tempo, WAHANIE_MAKS.wlasne),
		}));
	const orbity = orbityProjektow(n);
	return orbity.map((orbita, i) => {
		const krok = 360 / orbity.filter((o) => o === orbita).length;
		const j = orbity.slice(0, i).filter((o) => o === orbita).length;
		const przesuniecie = orbita === WSPOLNE_ORBITY.length ? 0 : 0.5;
		const tempo = TEMPO_WSPOLNYCH[orbita - 1];
		return {
			orbita,
			tempo,
			kat: -90 + (j + przesuniecie) * krok,
			...wahanie(i, j + 1, tempo, WAHANIE_MAKS.wspolne),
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

/** Własne orbity; kolory są w kosmos.css. @type {Wyglad[]} */
export const WYGLAD_WLASNYCH = [
	{ coIle: 18, srednie: 0.35, duze: 0.2, rozrzut: 1 },
	{ coIle: 14, srednie: 0.2, duze: 0.04, rozrzut: 0.7 },
	{ coIle: 22, srednie: 0.45, duze: 0.12, rozrzut: 0.85 },
	{ coIle: 16, srednie: 0.28, duze: 0.08, rozrzut: 0.95 },
	{ coIle: 25, srednie: 0.4, duze: 0.26, rozrzut: 0.75 },
	{ coIle: 15, srednie: 0.33, duze: 0.02, rozrzut: 0.9 },
	{ coIle: 27, srednie: 0.5, duze: 0.16, rozrzut: 0.8 },
	{ coIle: 20, srednie: 0.24, duze: 0.14, rozrzut: 0.67 },
];

// Własne orbity i tak się przecinają, więc ich pasy nie muszą się omijać, a łuki na telefonie
// są od siebie dość daleko.
export const ROZRZUT_WLASNYCH = 21;

/** Wspólne orbity od wewnętrznej. @type {Wyglad[]} */
export const WYGLAD_WSPOLNYCH = [
	{ coIle: 9, srednie: 0.2, duze: 0.03, rozrzut: 0.7 },
	{ coIle: 17, srednie: 0.4, duze: 0.28, rozrzut: 1 },
	{ coIle: 30, srednie: 0.45, duze: 0.15, rozrzut: 0.5 },
];

/**
 * Łuki na telefonie, na zmianę. Gęstsze niż orbity na komputerze, bo tam pasy leżą na sobie,
 * a tu osobno: na ekranie wychodzi podobny tłok.
 * @type {Wyglad[]}
 */
export const LUKI = [
	{ coIle: 4, srednie: 0.28, duze: 0.07, rozrzut: 0.85 },
	{ coIle: 5, srednie: 0.36, duze: 0.18, rozrzut: 1 },
	{ coIle: 6, srednie: 0.4, duze: 0.12, rozrzut: 0.75 },
];

/**
 * Czas obrotu łuku na telefonie, w sekundach. Promień rośnie co łuk o tyle samo, więc czas też:
 * kamyki suną wszędzie podobnie, 15–25 px/s, a co drugi łuk trochę szybciej.
 * @param {number} i
 */
export function czasLuku(i) {
	return 60 + (i % 2 === 0 ? 42 : 34) * i;
}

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
 * @param {Osie & { dx: number, dy: number, przechyl: number }} orbita `dx`, `dy` – największy
 *   odchył w px, `przechyl` w radianach
 * @param {number} obrot w radianach
 */
export function miejsceKamyka(
	{ kat, odchyl },
	{ rx, ry, dx, dy, przechyl },
	obrot,
) {
	const x = Math.cos(kat + obrot) * (rx + odchyl * dx);
	const y = Math.sin(kat + obrot) * (ry + odchyl * dy);
	return {
		x: Math.round(x * Math.cos(przechyl) - y * Math.sin(przechyl)),
		y: Math.round(x * Math.sin(przechyl) + y * Math.cos(przechyl)),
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
