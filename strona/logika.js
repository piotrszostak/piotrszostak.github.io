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
		kolor: KOLORY[i % KOLORY.length],
	}));
}

// Promienie orbit od wewnętrznej, jako część największych, jakie mieszczą się w układzie;
// pierwsza lista dla jednej orbity, druga dla dwóch, trzecia dla trzech.
export const ORBITY = [
	[{ x: 0.75, y: 0.85 }],
	[
		{ x: 0.74, y: 0.74 },
		{ x: 1, y: 1 },
	],
	[
		{ x: 0.7, y: 0.71 },
		{ x: 0.94, y: 0.96 },
		{ x: 1, y: 1 },
	],
];

/**
 * Ile planet na której orbicie, od wewnętrznej – im dalej od słońca, tym więcej.
 * @param {number} n
 * @returns {number[]}
 */
function liczbyNaOrbitach(n) {
	if (n <= 3) return [n];
	if (n <= 8) {
		const wewnatrz = Math.floor((n - 1) / 2);
		return [wewnatrz, n - wewnatrz];
	}
	const srodkowa = Math.floor(n / 3);
	return [srodkowa - 1, srodkowa, n - 2 * srodkowa + 1];
}

/**
 * Miejsca planet: kąty równo dookoła, w kolejności projektów, od góry.
 * @param {number} n
 * @returns {import("../typy").Miejsce[]}
 */
export function rozklad(n) {
	const miejsca = Array.from({ length: n }, (_, i) => ({
		orbita: 0,
		kat: -90 + (i * 360) / n,
	}));
	let wolne = miejsca;
	liczbyNaOrbitach(n).forEach((ile, i) => {
		const pula = wolne;
		for (let j = 0; j < ile; j++)
			pula[Math.floor((j * pula.length) / ile)].orbita = i + 1;
		wolne = pula.filter((m) => m.orbita === 0);
	});
	return miejsca;
}

/**
 * Projekt obok; po ostatnim pierwszy, przed pierwszym ostatni.
 * @param {number} i
 * @param {1 | -1} krok
 * @param {number} n
 * @returns {number}
 */
export function sasiedni(i, krok, n) {
	return (i + krok + n) % n;
}
