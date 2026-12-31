import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import {
	KAMYK,
	KOLORY,
	kamykiOrbity,
	LUKI,
	miejsceKamyka,
	ORBITY,
	obwodElipsy,
	PAS,
	PLANETY,
	projektyDoWidoku,
	rozklad,
	rozrzutKamykow,
	TEMPO,
	WYGLAD_ORBIT,
} from "../strona/logika.js";

const KOSMOS = new URL("../strona/kosmos/", import.meta.url);

test("każda planeta i słońce mają pikselową grafikę wersji kosmicznej", () => {
	for (const nazwa of [...PLANETY, "slonce"])
		assert.ok(existsSync(new URL(`grafiki/${nazwa}.png`, KOSMOS)), nazwa);
});

test("widok projektu ma pikselową planetę tę samą co w jasnej i kolor po kolei", () => {
	const projekt = {
		name: "a",
		lang: "b",
		desc: { pl: "", en: "" },
		tags: [],
	};
	const widok = projektyDoWidoku(Array(PLANETY.length + 1).fill(projekt), "pl");
	widok.forEach((p, i) => {
		assert.equal(p.piksele.split("/").at(-1), p.planeta.split("/").at(-1));
		assert.ok(existsSync(new URL(p.piksele, KOSMOS)), p.piksele);
		assert.equal(p.kolor, KOLORY[i % KOLORY.length]);
	});
});

test("rozkład: jedna orbita do 3 projektów, kąty równo od góry", () => {
	assert.deepEqual(rozklad(0), []);
	for (let n = 1; n <= 3; n++)
		rozklad(n).forEach(({ orbita, kat }, i) => {
			assert.equal(orbita, 1);
			assert.ok(Math.abs(kat - (-90 + (i * 360) / n)) < 1e-9);
		});
});

test("rozkład: przy 4–8 projektach nieparzyste (duże) na zewnątrz, parzyste (małe) wewnątrz", () => {
	for (let n = 4; n <= 8; n++)
		assert.deepEqual(
			rozklad(n).map((m) => m.orbita),
			Array.from({ length: n }, (_, i) => (i % 2 === 0 ? 2 : 1)),
		);
	// Ten sam podział wybiera duże planety w CSS.
	assert.match(
		css,
		/\.miejsce:nth-child\(odd\) \{\s*--pole-szer: var\(--pole-szer-duze\)/,
	);
});

test("rozkład: od 9 projektów trzy orbity, a im bliżej słońca, tym mniej planet", () => {
	for (let n = 9; n <= 24; n++) {
		const naOrbicie = [0, 0, 0];
		for (const { orbita } of rozklad(n)) naOrbicie[orbita - 1]++;
		const [a, b, c] = naOrbicie;
		assert.equal(a + b + c, n);
		assert.ok(a > 0 && a < b && b < c, `n=${n}: ${naOrbicie}`);
	}
});

test("rozkład: kąty równo na każdej orbicie, w kolejności projektów; zewnętrzna od góry, inne przesunięte", () => {
	for (let n = 1; n <= 24; n++) {
		const miejsca = rozklad(n);
		const ostatnia = Math.max(...miejsca.map((m) => m.orbita));
		for (let o = 1; o <= ostatnia; o++) {
			const katy = miejsca.filter((m) => m.orbita === o).map((m) => m.kat);
			const krok = 360 / katy.length;
			const przesuniecie = n === 7 ? krok / 3 : krok / 2;
			const start = o === ostatnia ? -90 : -90 + przesuniecie;
			katy.forEach((kat, j) => {
				assert.ok(Math.abs(kat - (start + j * krok)) < 1e-9, `n=${n}: ${katy}`);
			});
		}
	}
});

// Wymiary bierzemy z kosmos.css, a wzory niżej są przepisane z reguł .uklad i .miejsce.
const css = readFileSync(new URL("kosmos.css", KOSMOS), "utf8");
/** @param {RegExp} wzor */
const zCss = (wzor) => {
	const trafienie = css.match(wzor);
	assert.ok(trafienie, `brak w kosmos.css: ${wzor}`);
	return Number(trafienie[1]);
};
const SZER = zCss(/--pole-szer: (\d+)px/);
const GORA = zCss(/--pole-gora: (\d+)px/);
const DOL = zCss(/--pole-dol: (\d+)px/);
const SZER_DUZE = zCss(/--pole-szer-duze: (\d+)px/);
const GORA_DUZE = zCss(/--pole-gora-duze: (\d+)px/);
const DOL_DUZE = zCss(/--pole-dol-duze: (\d+)px/);
const OBRAZ = zCss(/--obraz: (\d+)px/);
const OBRAZ_DUZY = zCss(/--obraz-duzy: (\d+)px/);
const SKALA_MALEJ = zCss(/--skala: (1);/);
const SKALA_DUZEJ = zCss(/--skala: (1\.\d+);/);
const STOPIEN = zCss(/--stopien: ([\d.]+);/);
const OPAD_NAZWY = zCss(/--opad-nazwy: (\d+)px/);
const KLATKI = zCss(/--klatki: (\d+);/);
const ODSTEP_KLATEK = zCss(/--odstep-klatek: (\d+)px;/);
const SLONCE = zCss(/--slonce-male: (\d+)px/);
const SLONCE_DUZE = zCss(/--slonce-duze: (\d+)px/);
const SLONCE_NAJWIEKSZE = zCss(/--slonce-najwieksze: (\d+)px/);
// Wymiary grafik: słońce ma 72 px, planety najwyżej 48 px.
const PIKSELE_SLONCA = 72;
const PIKSELE_PLANETY = 48;
const PIKSEL = zCss(/--piksel: calc\(var\(--slonce\) \/ (\d+)\)/);
/** Zasięg poświaty poza tarczę, w pikselach słońca. */
const POSWIATA =
	Math.max(
		...[...css.matchAll(/0 0 0 calc\((\d+) \* var\(--piksel\)\)/g)].map((m) =>
			Number(m[1]),
		),
	) - 1;
/** @param {string} regula początek selektora pierwszej reguły w zapytaniu */
const progUkladu = (regula) => {
	const trafienie = css.match(
		new RegExp(
			`@container uklad \\(min-width: (\\d+)px\\) and \\(min-height: (\\d+)px\\) \\{\\s*${regula}`,
		),
	);
	assert.ok(trafienie, `brak progu układu: ${regula}`);
	return { szer: Number(trafienie[1]), wys: Number(trafienie[2]) };
};
const BEZ_TRZECH = '\\.uklad:not\\(\\[data-orbity="3"\\]\\) ';
const PROG_SLONCA = progUkladu(
	`${BEZ_TRZECH}\\.slonce \\{\\s*--slonce: var\\(--slonce-duze\\)`,
);
const PROG_NAJWIEKSZEGO = progUkladu(
	`${BEZ_TRZECH}\\.slonce \\{\\s*--slonce: var\\(--slonce-najwieksze\\)`,
);
const PROG_PLANET = progUkladu(
	`${BEZ_TRZECH}:is\\(\\.orbita, \\.slonce, \\.miejsce\\)`,
);
const PROG_DUZEGO = zCss(/@container uklad \(min-height: (\d+)px\)/);
const MIN = zCss(/--uklad-min: (\d+)px/);
const MIN_TRZY = zCss(/--uklad-min-trzy: (\d+)px/);
const PROG = zCss(/@media \(width < (\d+)px\)/);
const POD_SLONCEM = zCss(/--pod-sloncem: (\d+)px/);
const KROK_W_DOL = zCss(/--krok-w-dol: (\d+)px/);
const OD_SRODKA = zCss(/--od-srodka: (\d+)cqi/) / 100;
const OD_SRODKA_MAKS = zCss(/--od-srodka-maks: (\d+)px/);
const MARGINES = zCss(/--o24: (\d+)px/);
const OBRYS = 8;

/**
 * Rozmiary, które CSS wybiera dla układu.
 * @param {number} ileOrbit
 * @param {number} szer
 * @param {number} wys
 */
function rozmiary(ileOrbit, szer, wys) {
	const od = (/** @type {{ szer: number, wys: number }} */ prog) =>
		ileOrbit < 3 && szer >= prog.szer && wys >= prog.wys;
	const slonce = od(PROG_NAJWIEKSZEGO)
		? SLONCE_NAJWIEKSZE
		: od(PROG_SLONCA) || wys >= PROG_DUZEGO
			? SLONCE_DUZE
			: SLONCE;
	const male = { szer: SZER, gora: GORA, dol: DOL };
	const duze = od(PROG_PLANET)
		? { szer: SZER_DUZE, gora: GORA_DUZE, dol: DOL_DUZE }
		: male;
	return {
		promien: slonce / 2,
		poswiata: (POSWIATA * slonce) / PIKSEL,
		male,
		duze,
	};
}

/**
 * Najmniejsze odstępy przy pełnym obrocie: między prostokątami planet tej samej orbity,
 * także przy największym wahaniu obu, oraz planet i słońca (`sasiad`),
 * planet od brzegu układu (`brzeg`), od okrągłej tarczy słońca (`tarcza`) i od jej poświaty (`poswiata`).
 * @param {number} n
 * @param {number} szer
 * @param {number} wys
 */
function luz(n, szer, wys) {
	const miejsca = rozklad(n);
	const ileOrbit = Math.max(...miejsca.map((m) => m.orbita));
	const orbity = ORBITY[ileOrbit - 1];
	const { promien, poswiata, male, duze } = rozmiary(ileOrbit, szer, wys);
	const sx = szer / 2;
	const sy = wys / 2 - (duze.dol - duze.gora) / 2;
	let sasiad = Number.POSITIVE_INFINITY;
	let brzeg = Number.POSITIVE_INFINITY;
	let tarcza = Number.POSITIVE_INFINITY;
	/**
	 * @param {number} i
	 * @param {number} stopnie
	 */
	const poleW = (i, stopnie) => {
		const pole = i % 2 === 0 ? duze : male;
		const rad = (stopnie * Math.PI) / 180;
		const { x, y } = orbity[miejsca[i].orbita - 1];
		const px = sx + Math.cos(rad) * x * (szer / 2 - duze.szer / 2);
		const py = sy + Math.sin(rad) * y * (wys / 2 - (duze.gora + duze.dol) / 2);
		return {
			l: px - pole.szer / 2,
			p: px + pole.szer / 2,
			g: py - pole.gora,
			d: py + pole.dol,
		};
	};
	/** @typedef {ReturnType<typeof poleW>} Pole */
	const odstep = (/** @type {Pole} */ a, /** @type {Pole} */ b) =>
		Math.max(a.l - b.p, b.l - a.p, a.g - b.d, b.g - a.d);
	const poleSlonca = {
		l: sx - promien,
		p: sx + promien,
		g: sy - promien,
		d: sy + promien,
	};
	for (let obrot = 0; obrot < 360; obrot += 5)
		miejsca.forEach((m, i) => {
			const pole = poleW(i, obrot + m.kat);
			const { l, p, g, d } = pole;
			brzeg = Math.min(brzeg, l, g, szer - p, wys - d);
			const dx = Math.max(l - sx, sx - p, 0);
			const dy = Math.max(g - sy, sy - d, 0);
			tarcza = Math.min(tarcza, Math.hypot(dx, dy) - promien);
			sasiad = Math.min(sasiad, odstep(pole, poleSlonca));
			miejsca.forEach((inne, j) => {
				if (j <= i || inne.orbita !== m.orbita) return;
				const wahanie = m.amplituda + inne.amplituda;
				for (const zmiana of [-wahanie, -wahanie / 2, 0, wahanie / 2, wahanie])
					sasiad = Math.min(
						sasiad,
						odstep(pole, poleW(j, obrot + inne.kat + zmiana)),
					);
			});
		});
	return { sasiad, brzeg, tarcza, poswiata: tarcza - poswiata };
}

/**
 * @param {number} odN
 * @param {number} doN
 * @param {[number, number][]} rozmiary
 * @param {number} odstep
 */
function sprawdzUklad(odN, doN, rozmiary, odstep) {
	for (const [szer, wys] of rozmiary)
		for (let n = odN; n <= doN; n++) {
			const { sasiad, brzeg, poswiata } = luz(n, szer, wys);
			const opis = `n=${n}, ${szer}×${wys}: ${sasiad}, ${brzeg}, ${poswiata}`;
			assert.ok(sasiad >= odstep, opis);
			assert.ok(brzeg >= -1e-9, opis);
			assert.ok(poswiata >= odstep, opis);
		}
}

test("do 8 projektów: planety jednej orbity nie dotykają siebie, a żadna słońca, z miejscem na obrys fokusu", () => {
	sprawdzUklad(
		1,
		8,
		[
			[1000, MIN],
			[1000, 620],
			[1200, 680],
			[1000, PROG_DUZEGO],
			[1200, PROG_DUZEGO - 1],
			[1200, PROG_DUZEGO],
			[1200, 1000],
		],
		OBRYS,
	);
});

// Układ jest węższy od okna o marginesy, a niższy o pasek i podpowiedź, razem około 167 px.
/** @type {[number, number][]} */
const OKNA = [
	[860, 800],
	[1280, 800],
	[1440, 900],
	[1920, 1080],
];
const UKLAD_SZER = zCss(/--uklad-szer: (\d+)px/);
/** @type {[number, number][]} */
const UKLADY = OKNA.map(([szer, wys]) => [
	Math.min(szer - 2 * MARGINES, UKLAD_SZER),
	wys - 167,
]);

test("stojące planety (ograniczone animacje): do 8 projektów tarcze zachodzą na siebie najwyżej o kilka pikseli", () => {
	for (const [szer, wys] of UKLADY)
		for (let n = 4; n <= 8; n++) {
			const { male, duze } = rozmiary(2, szer, wys);
			const tarcze = rozklad(n).map(({ orbita, kat }, i) => {
				const rad = (kat * Math.PI) / 180;
				const { x, y } = ORBITY[1][orbita - 1];
				return {
					x: (Math.cos(rad) * x * (szer - duze.szer)) / 2,
					y: (Math.sin(rad) * y * (wys - duze.gora - duze.dol)) / 2,
					r: (i % 2 === 0 && duze !== male ? OBRAZ_DUZY : OBRAZ) / 2,
				};
			});
			tarcze.forEach((a, i) => {
				for (const b of tarcze.slice(i + 1))
					assert.ok(
						// W najwęższym oknie przy 7 projektach zostaje 6 px.
						Math.hypot(a.x - b.x, a.y - b.y) > a.r + b.r - 7,
						`n=${n}, ${szer}×${wys}`,
					);
			});
		}
});

test("typowe okna: do 8 projektów z miejscem na obrys fokusu i poświatę", () => {
	sprawdzUklad(1, 8, UKLADY, OBRYS);
});

test("progi rozmiarów: do 8 projektów mieści się dokładnie od progu i tuż przed nim", () => {
	for (const { szer, wys } of [PROG_SLONCA, PROG_PLANET, PROG_NAJWIEKSZEGO])
		sprawdzUklad(
			1,
			8,
			[
				[szer, wys],
				[szer, wys - 1],
				[UKLAD_SZER, wys],
				[UKLAD_SZER, wys - 1],
			],
			OBRYS,
		);
});

test("rozmiary w typowych oknach: słońce 2x, 3x, 3x, 4x, duże planety od 1440×900", () => {
	assert.deepEqual(
		UKLADY.map(([szer, wys]) => {
			const { promien, male, duze } = rozmiary(2, szer, wys);
			return [(2 * promien) / PIKSELE_SLONCA, duze !== male];
		}),
		[
			[2, false],
			[3, false],
			[3, true],
			[4, true],
		],
	);
});

test("grafiki są powiększane całkowitą krotnością, a tarcza mieści się w polu", () => {
	assert.equal(PIKSEL, PIKSELE_SLONCA);
	assert.equal(OBRAZ, 2 * PIKSELE_PLANETY);
	assert.equal(OBRAZ_DUZY, 3 * PIKSELE_PLANETY);
	// Tarcza ma już 2x (.tarcza w kosmos.css).
	assert.equal(2 * SKALA_DUZEJ, 3);
	const odstep = zCss(/--o4: (\d+)px/);
	assert.equal(GORA, OBRAZ / 2 + odstep);
	assert.equal(GORA_DUZE, OBRAZ_DUZY / 2 + odstep);
	assert.equal(DOL_DUZE - GORA_DUZE, DOL - GORA);
	assert.ok(SZER_DUZE >= OBRAZ_DUZY);
});

test("wyróżniona planeta: całkowita krotność, a urosła tarcza nie wchodzi na nazwę", () => {
	const przerwa = zCss(/\.planeta \{[^}]*\bgap: var\(--o(\d+)\)/);
	for (const [skala, obraz, krotnosc] of [
		[SKALA_MALEJ, OBRAZ, 3],
		[SKALA_DUZEJ, OBRAZ_DUZY, 4],
	]) {
		// Tarcza ma już 2x (.tarcza w kosmos.css).
		assert.equal(2 * (skala + STOPIEN), krotnosc);
		const promien = (krotnosc * PIKSELE_PLANETY) / 2;
		const goraNazwy = obraz / 2 + przerwa + OPAD_NAZWY;
		assert.ok(goraNazwy - promien >= OBRYS, `${krotnosc}x`);
	}
});

test("pasek klatek planety: bok z danych, tyle klatek z odstępem, ile podaje CSS", () => {
	const projekt = {
		name: "a",
		lang: "b",
		desc: { pl: "", en: "" },
		tags: [],
	};
	const widok = projektyDoWidoku(Array(PLANETY.length).fill(projekt), "pl");
	for (const { piksele, bok } of widok) {
		// Szerokość i wysokość z nagłówka IHDR pliku PNG.
		const png = readFileSync(new URL(piksele, KOSMOS));
		assert.equal(png.toString("latin1", 12, 16), "IHDR", piksele);
		assert.equal(png.readUInt32BE(16), bok, piksele);
		assert.equal(png.readUInt32BE(20), (bok + ODSTEP_KLATEK) * KLATKI, piksele);
		assert.ok(bok <= PIKSELE_PLANETY, piksele);
	}
});

test("obrót planety przeskakuje o całe klatki, a duże obracają się wolniej od małych", () => {
	assert.match(css, /animation: obrot [^;]*steps\(var\(--klatki\)\) infinite/);
	const czas = (/** @type {number} */ nr) => {
		const regula = new RegExp(
			`\\.miejsce:nth-child\\(6n${nr === 6 ? "" : ` \\+ ${nr}`}\\) \\.tarcza \\{\\s*animation-duration: var\\((--[\\w-]+)\\)`,
		);
		const zmienna = css.match(regula)?.[1];
		assert.ok(zmienna, `planeta ${nr}`);
		return zCss(new RegExp(`${zmienna}: (\\d+)s;`));
	};
	const duze = [1, 3, 5].map(czas);
	const male = [2, 4, 6].map(czas);
	assert.deepEqual(duze, [13, 15, 17]);
	assert.deepEqual(male, [7, 8, 9]);
	assert.ok(Math.max(...male) < Math.min(...duze));
});

/** Animacje krążenia z reguły .uklad: nazwa, czas w sekundach i liczba skoków. */
const KRAZENIE = new Map(
	[
		...(css.match(/\.uklad \{\s*animation:([^;]*);/)?.[1] ?? "").matchAll(
			/([\w-]+)\s+var\((--[\w-]+)\)\s+steps\((\d+)\)\s+infinite/g,
		),
	].map(([, nazwa, czas, skoki]) => [
		nazwa,
		{ czas: zCss(new RegExp(`${czas}: (\\d+)s;`)), skoki: Number(skoki) },
	]),
);
const czasKrazenia = (/** @type {string} */ nazwa) => {
	const animacja = KRAZENIE.get(nazwa);
	assert.ok(animacja, `brak animacji ${nazwa}`);
	return animacja.czas;
};

test("krążenie: każda animacja ma 15 skoków na sekundę i zapętla się po pełnym kole", () => {
	assert.deepEqual([...KRAZENIE.keys()].sort(), [
		"kamyki-1",
		"kamyki-2",
		"kamyki-3",
		"planetoidy",
		"planety-1",
		"planety-2",
		"planety-3",
		"rytm",
	]);
	for (const [nazwa, { czas, skoki }] of KRAZENIE) {
		assert.equal(skoki, 15 * czas, nazwa);
		assert.match(
			css,
			new RegExp(
				`@property --${nazwa} \\{\\s*syntax: "<angle>";\\s*inherits: true;\\s*initial-value: 0deg;`,
			),
		);
		assert.match(
			css,
			new RegExp(
				`@keyframes ${nazwa} \\{\\s*to \\{\\s*--${nazwa}: 360deg;\\s*\\}`,
			),
		);
	}
	// Wahanie wraca do początku razem z rytmem tylko przy całkowitym k.
	for (let n = 1; n <= 24; n++)
		for (const { k } of rozklad(n)) assert.ok(Number.isInteger(k) && k > 0);
});

test("krążenie: dalsza orbita wolniej, czasy w CSS te same co w logice, kamyki własnym tempem", () => {
	const planety = [1, 2, 3].map((o) => czasKrazenia(`planety-${o}`));
	assert.deepEqual(planety, TEMPO.planety);
	assert.equal(czasKrazenia("rytm"), TEMPO.rytm);
	assert.ok(planety[0] < planety[1] && planety[1] < planety[2]);
	const kamyki = [1, 2, 3].map((o) => czasKrazenia(`kamyki-${o}`));
	assert.equal(new Set([...planety, ...kamyki]).size, 6);
	for (const o of [1, 2, 3]) {
		assert.match(
			css,
			new RegExp(
				`\\.miejsce\\[data-orbita="${o}"\\] \\{\\s*--obieg: var\\(--planety-${o}\\)`,
			),
		);
		assert.match(
			css,
			new RegExp(
				`\\.elipsa\\[data-orbita="${o}"\\] \\{\\s*--obrot: var\\(--kamyki-${o}\\)`,
			),
		);
	}
});

test("wahanie: prędkość 0,55–1,45 średniej, bez cofania, a każda planeta orbity ma inny rytm", () => {
	const { rytm } = TEMPO;
	for (let n = 1; n <= 24; n++) {
		const miejsca = rozklad(n);
		for (const { orbita, k, faza, amplituda } of miejsca) {
			assert.ok(amplituda > 0 && amplituda <= 12);
			const obieg = TEMPO.planety[orbita - 1];
			const kat = (/** @type {number} */ t) =>
				(360 * t) / obieg +
				amplituda *
					Math.sin(2 * Math.PI * ((k * t) / rytm) + (faza * Math.PI) / 180);
			const klatka = 1 / 15;
			for (let i = 0; i < rytm * 15; i++) {
				const predkosc =
					(kat((i + 1) * klatka) - kat(i * klatka)) / klatka / (360 / obieg);
				assert.ok(
					predkosc >= 0.55 && predkosc <= 1.45,
					`n=${n}, k=${k}: ${predkosc}`,
				);
			}
		}
		for (const o of [1, 2, 3]) {
			const naOrbicie = miejsca.filter((m) => m.orbita === o);
			for (const pole of /** @type {const} */ (["k", "faza"]))
				assert.equal(
					new Set(naOrbicie.map((m) => m[pole])).size,
					naOrbicie.length,
				);
		}
	}
});

test("podpis nie wychodzi poza okno z boku ani z dołu", () => {
	const min = zCss(/--podpis-min: (\d+)px/);
	const maks = zCss(/--podpis-maks: (\d+)px/);
	// Pod układem jest 79 px na ukrytą wtedy podpowiedź: 20 + (4 + 27 + 4) + 24.
	const podUkladem = 79;
	// Najdłuższe tagi w dane.json mają 270 px, dopełnienie po bokach razem 16 px.
	const jedenWiersz = 270 + 2 * OBRYS;
	assert.ok(jedenWiersz <= maks);
	for (const [szer, wys] of [...UKLADY, [PROG - 2 * MARGINES - 17, MIN]])
		for (const ileOrbit of [1, 2]) {
			const { duze } = rozmiary(ileOrbit, szer, wys);
			const { x, y } = ORBITY[ileOrbit - 1][ileOrbit - 1];
			for (let kat = 0; kat < 360; kat++) {
				const rad = (kat * Math.PI) / 180;
				const tx = Math.cos(rad) * x * (szer / 2 - duze.szer / 2);
				const ty = Math.sin(rad) * y * (wys - duze.gora - duze.dol) * 0.5;
				const doBrzegu = szer / 2 + MARGINES - OBRYS;
				const podpis = Math.min(
					Math.max(min, 2 * (doBrzegu - Math.abs(tx))),
					maks,
				);
				const zasieg = doBrzegu - podpis / 2;
				const srodek = Math.min(Math.max(tx, -zasieg), zasieg);
				const opis = `${szer}×${wys}, kąt ${kat}`;
				assert.ok(Math.abs(srodek) + podpis / 2 <= doBrzegu + 1e-9, opis);
				// Przycisk wystaje z pola o 2,5 px, odstęp 8 px, dopełnienie i ramka 2 × 2 px
				// i 2 px; wiersz języka 15 px, tagów 20 px.
				const wiersze = podpis >= jedenWiersz ? 1 : 2;
				const dol = 2.5 + OPAD_NAZWY + 8 + 6 + 15 + 20 * wiersze;
				const zapas = (wys - duze.gora - duze.dol) / 2 - ty;
				assert.ok(dol <= zapas + podUkladem, opis);
			}
		}
});

test("duże rozmiary nie włączają się w wąskim oknie", () => {
	for (const { szer } of [PROG_SLONCA, PROG_PLANET, PROG_NAJWIEKSZEGO])
		assert.ok(szer >= PROG);
});

test("orbity się nie stykają, a po bokach słońca jest miejsce na pas planetoid", () => {
	for (const [szer, wys] of UKLADY)
		ORBITY.forEach((orbity, i) => {
			const { promien, poswiata, duze } = rozmiary(i + 1, szer, wys);
			const osie = orbity.map(({ x, y }) => ({
				x: (x * (szer - duze.szer)) / 2,
				y: (y * (wys - duze.gora - duze.dol)) / 2,
			}));
			const opis = `${i + 1} orbity, ${szer}×${wys}`;
			for (let o = 1; o < osie.length; o++)
				assert.ok(
					osie[o].x - osie[o - 1].x >= OBRYS &&
						osie[o].y - osie[o - 1].y >= OBRYS,
					opis,
				);
			const pas = osie[0].x - duze.szer / 2 - promien - poswiata;
			assert.ok(pas >= 100, `${opis}: ${pas}`);
		});
});

test("9–12 projektów: mieszczą się od najmniejszej wysokości układu z trzema orbitami", () => {
	sprawdzUklad(9, 9, [[1000, 620]], 0);
	sprawdzUklad(9, 10, [[1200, 680]], 0);
	sprawdzUklad(
		9,
		12,
		[
			[1000, MIN_TRZY],
			[1200, MIN_TRZY],
			[1200, 1000],
		],
		0,
	);
});

test("najwęższe okno z krążeniem mieści 6 projektów, także z paskiem przewijania", () => {
	for (const pasek of [0, 17]) {
		const szer = PROG - 2 * MARGINES - pasek;
		// Rogi pól mijają kwadrat słońca o włos, ale samo słońce jest okrągłe.
		sprawdzUklad(1, 6, [[szer, MIN]], 0);
		for (let n = 1; n <= 6; n++)
			assert.ok(luz(n, szer, MIN).poswiata >= OBRYS, `n=${n}, ${szer}`);
	}
});

test("cały plik ma jeden próg między układem szerokim a wąskim", () => {
	const progi = [...css.matchAll(/\(width (?:<|>=) (\d+)px\)/g)].map(
		(m) => m[1],
	);
	assert.deepEqual([...new Set(progi)], [String(PROG)]);
});

test("wąskie okno: planety nie dotykają siebie ani słońca i mieszczą się na szerokość", () => {
	for (const okno of [320, 375, 430, 768, PROG - 1])
		for (let n = 1; n <= 12; n++) {
			const szer = okno - 2 * MARGINES;
			const bok = Math.min(OD_SRODKA * szer, OD_SRODKA_MAKS);
			const pola = Array.from({ length: n }, (_, i) => {
				const x = szer / 2 + (i % 2 === 0 ? -bok : bok);
				const y = SLONCE + POD_SLONCEM + GORA + i * KROK_W_DOL;
				return { l: x - SZER / 2, p: x + SZER / 2, g: y - GORA, d: y + DOL };
			});
			const opis = `n=${n}, okno ${okno}`;
			for (const { l, p } of pola)
				assert.ok(l >= OBRYS && p <= szer - OBRYS, opis);
			pola.push({
				l: (szer - SLONCE) / 2,
				p: (szer + SLONCE) / 2,
				g: 0,
				d: SLONCE,
			});
			pola.forEach((a, i) => {
				for (const b of pola.slice(i + 1)) {
					const luz = Math.max(a.l - b.p, b.l - a.p, a.g - b.d, b.g - a.d);
					assert.ok(luz >= OBRYS, `${opis}: ${luz}`);
				}
			});
		}
});

test("kamyki: zawsze te same, inne na każdej orbicie, trzy wielkości, w granicach", () => {
	const kamykiPasa = (
		/** @type {number} */ ile,
		/** @type {number} */ ziarno,
	) => kamykiOrbity(ile, ziarno, PAS);
	assert.deepEqual(kamykiPasa(300, 1), kamykiPasa(300, 1));
	assert.deepEqual(kamykiPasa(300, 1).slice(0, 100), kamykiPasa(100, 1));
	assert.notDeepEqual(kamykiPasa(100, 1), kamykiPasa(100, 2));
	[PAS, ...WYGLAD_ORBIT, ...LUKI].forEach((wyglad, ziarno) => {
		const kamyki = kamykiOrbity(300, ziarno, wyglad);
		for (const { kat, odchyl } of kamyki) {
			assert.ok(kat >= 0 && kat < 2 * Math.PI);
			assert.ok(odchyl >= -1 && odchyl <= 1);
		}
		const ile = KAMYK.boki.map(
			(_, w) => kamyki.filter(({ wielkosc }) => wielkosc === w).length / 300,
		);
		const { srednie, duze } = wyglad;
		[1 - srednie - duze, srednie, duze].forEach((udzial, w) => {
			assert.ok(Math.abs(ile[w] - udzial) < 0.03, `ziarno ${ziarno}: ${ile}`);
		});
		// Równo dookoła: nigdzie nie ma dziury na kilka kamyków.
		const katy = kamyki.map(({ kat }) => kat).sort((a, b) => a - b);
		const przerwy = katy.map(
			(k, i) => (katy[i + 1] ?? katy[0] + 2 * Math.PI) - k,
		);
		assert.ok(Math.max(...przerwy) < (3 * 2 * Math.PI) / 300);
	});
});

test("każda orbita wygląda inaczej: dalsza rzadsza, druga ma najwięcej dużych, rozrzut w granicach", () => {
	assert.equal(WYGLAD_ORBIT.length, 3);
	const [a, b, c] = WYGLAD_ORBIT;
	assert.ok(a.coIle < b.coIle && b.coIle < c.coIle);
	assert.ok(b.duze > a.duze && b.duze > c.duze);
	for (const { rozrzut } of [...WYGLAD_ORBIT, ...LUKI])
		assert.ok(rozrzut > 0 && rozrzut <= 1);
	assert.equal(new Set(LUKI.map((l) => l.coIle)).size, LUKI.length);
});

test("obwód: koło dokładnie, spłaszczona elipsa prawie jak dwie średnice", () => {
	assert.ok(Math.abs(obwodElipsy(100, 100) - 200 * Math.PI) < 1e-9);
	assert.ok(Math.abs(obwodElipsy(100, 0) / 400 - 1) < 0.01);
	assert.equal(obwodElipsy(0, 0), 0);
});

test("miejsce kamyka: obrót przesuwa zgodnie z zegarem, odchył w obu osiach, całe piksele", () => {
	const kamyk = { kat: 0, odchyl: 1, wielkosc: 0 };
	const orbita = { rx: 200, ry: 100, dx: 7, dy: 5 };
	assert.deepEqual(miejsceKamyka(kamyk, orbita, 0), { x: 207, y: 0 });
	assert.deepEqual(miejsceKamyka(kamyk, orbita, Math.PI / 2), { x: 0, y: 105 });
	const { x, y } = miejsceKamyka({ ...kamyk, odchyl: -0.3 }, orbita, 1);
	assert.ok(Number.isInteger(x) && Number.isInteger(y));
});

test("rozrzut: najwyżej 7 px, maleje z najmniejszą przerwą, nigdy poniżej zera", () => {
	const kola = (/** @type {number[]} */ ...r) =>
		r.map((promien) => ({ rx: promien, ry: promien }));
	assert.equal(rozrzutKamykow([]), 7);
	assert.equal(rozrzutKamykow(kola(100)), 7);
	assert.equal(rozrzutKamykow(kola(100, 200)), 7);
	assert.equal(rozrzutKamykow(kola(100, 125)), 4);
	assert.equal(rozrzutKamykow(kola(100, 200, 225)), 4);
	assert.equal(
		rozrzutKamykow([
			{ rx: 100, ry: 100 },
			{ rx: 200, ry: 125 },
		]),
		4,
	);
	assert.equal(rozrzutKamykow(kola(100, 110)), 0);
});

/** Największy kamyk razem z cieniem, od jego miejsca w prawo i w dół. */
const DUZY_KAMYK = Math.max(...KAMYK.boki) + KAMYK.cien;
const PAS_X = zCss(/\.pas \{\s*--orbita-x: ([\d.]+);/);
const PAS_Y = zCss(/\.pas \{[^}]*--orbita-y: ([\d.]+);/);

test("pas planetoid leży między poświatą słońca a orbitami", () => {
	const min = 1 - PAS.rozrzut;
	const maks = 1 + PAS.rozrzut;
	for (const [szer, wys] of [...UKLADY, [PROG - 2 * MARGINES - 17, MIN]])
		for (const ileOrbit of [1, 2, 3]) {
			if (ileOrbit === 3 && wys < MIN_TRZY) continue;
			const { duze, promien, poswiata } = rozmiary(ileOrbit, szer, wys);
			const rx = szer / 2 - duze.szer / 2;
			const ry = (wys - duze.gora - duze.dol) / 2;
			const opis = `${szer}×${wys}, orbit ${ileOrbit}`;
			assert.ok(
				min * Math.min(PAS_X * rx, PAS_Y * ry) - DUZY_KAMYK >=
					promien + poswiata,
				opis,
			);
			const pierwsza = ORBITY[ileOrbit - 1][0];
			assert.ok(maks * PAS_X < pierwsza.x && maks * PAS_Y < pierwsza.y, opis);
		}
});

/**
 * Najmniejszy odstęp między kwadratami największych kamyków na brzegach dwóch pasów,
 * w dowolnych miejscach obu orbit.
 * @param {{ rx: number, ry: number, dx: number, dy: number }} wewn
 * @param {{ rx: number, ry: number, dx: number, dy: number }} zewn
 */
function odstepPasow(wewn, zewn) {
	const brzeg = (
		/** @type {typeof wewn} */ orbita,
		/** @type {number} */ odchyl,
	) =>
		Array.from({ length: 721 }, (_, i) =>
			miejsceKamyka(
				{ kat: (i * Math.PI) / 1440, odchyl, wielkosc: 2 },
				orbita,
				0,
			),
		);
	const daleko = brzeg(zewn, -1);
	let odstep = Number.POSITIVE_INFINITY;
	for (const a of brzeg(wewn, 1))
		for (const b of daleko)
			odstep = Math.min(
				odstep,
				Math.hypot(
					Math.max(Math.abs(a.x - b.x) - DUZY_KAMYK, 0),
					Math.max(Math.abs(a.y - b.y) - DUZY_KAMYK, 0),
				),
			);
	return odstep;
}

/** @param {{ rx: number, ry: number }[]} osie */
const zRozrzutem = (osie) => {
	const rozrzut = rozrzutKamykow(osie);
	return osie.map((o) => ({ ...o, dx: rozrzut, dy: rozrzut }));
};

test("szerokie okno: pasy kamyków sąsiednich orbit nie zachodzą na siebie", () => {
	for (const [szer, wys] of [...UKLADY, [PROG - 2 * MARGINES - 17, MIN]])
		for (const ileOrbit of [1, 2, 3]) {
			if (ileOrbit === 3 && wys < MIN_TRZY) continue;
			const { duze } = rozmiary(ileOrbit, szer, wys);
			const osie = (/** @type {number} */ x, /** @type {number} */ y) => ({
				rx: (x * (szer - duze.szer)) / 2,
				ry: (y * (wys - duze.gora - duze.dol)) / 2,
			});
			const pasy = zRozrzutem(
				ORBITY[ileOrbit - 1].map(({ x, y }) => osie(x, y)),
			);
			const pas = osie(PAS_X, PAS_Y);
			// Przy trzech orbitach pas planetoid sięga prawie pierwszej z nich (test wyżej).
			if (ileOrbit < 3)
				pasy.unshift({
					...pas,
					dx: PAS.rozrzut * pas.rx,
					dy: PAS.rozrzut * pas.ry,
				});
			for (let o = 1; o < pasy.length; o++) {
				const odstep = odstepPasow(pasy[o - 1], pasy[o]);
				const opis = `${szer}×${wys}, orbit ${ileOrbit}, ${o}: ${odstep}`;
				// Trzy orbity są tak blisko, że nawet bez rozrzutu nie ma tam 8 px.
				if (ileOrbit < 3) assert.ok(odstep >= OBRYS, opis);
				else assert.ok(odstep > 0, opis);
			}
		}
});

test("wąskie okno: łuki mają pełny rozrzut i nie zachodzą na siebie", () => {
	for (const okno of [320, 375, 430, 768, PROG - 1]) {
		const bok = Math.min(OD_SRODKA * (okno - 2 * MARGINES), OD_SRODKA_MAKS);
		const luki = zRozrzutem(
			Array.from({ length: 12 }, (_, i) => {
				const r = Math.hypot(
					bok,
					SLONCE / 2 + POD_SLONCEM + GORA + i * KROK_W_DOL,
				);
				return { rx: r, ry: r };
			}),
		);
		assert.equal(luki[0].dx, 7);
		for (let i = 1; i < luki.length; i++)
			assert.ok(odstepPasow(luki[i - 1], luki[i]) >= OBRYS, `${okno}, ${i}`);
	}
});

test("głębia: warstwa drobnych gwiazd wystaje poza okno dalej, niż się przesuwa", () => {
	const [, glebia, zapas] =
		css.match(
			/\.drobne \{\s*--glebia: (\d+)px;[^}]*inset: calc\(-1 \* var\(--o(\d+)\)\)/,
		) ?? [];
	assert.ok(Number(zapas) >= Number(glebia), `${zapas}, ${glebia}`);
});

test("głębia: przesunięte gwiazdki nie są ucinane pod paskiem ani na dole", () => {
	const glebia = zCss(/\.tw \{\s*--glebia: (\d+)px/);
	const html = readFileSync(new URL("index.html", KOSMOS), "utf8");
	const gwiazdki = [
		...html.matchAll(
			/class="tw (s-[a-z0-9]+)[^"]*"\s*style="[^"]*top: (\d+)%/g,
		),
	];
	assert.equal(gwiazdki.length, html.split('class="tw ').length - 1);
	for (const [, ksztalt, top] of gwiazdki) {
		const regula =
			css.match(new RegExp(`\\.${ksztalt} \\{[^}]*\\}`))?.[0] ?? "";
		const bok = Number(regula.match(/height: (\d+)px/)?.[1] ?? 4);
		const ramie = Math.max(
			0,
			...[...regula.matchAll(/(\d+)px/g)].map((m) => Number(m[1])),
		);
		const y = (MIN * Number(top)) / 100;
		const zasieg = regula.includes("box-shadow") ? ramie : 0;
		assert.ok(y - glebia - zasieg >= 0, `${ksztalt} ${top}%`);
		assert.ok(y + glebia + bok + zasieg <= MIN, `${ksztalt} ${top}%`);
	}
});

/** Reguła, której selektor to dokładnie `selektor`. @param {string} selektor */
const regulaCss = (selektor) => {
	const i = css.lastIndexOf(`\n${selektor} {`);
	assert.ok(i >= 0, `brak reguły ${selektor}`);
	return css.slice(i, css.indexOf("}", i));
};

test("asteroidy: ogon leży na torze za głową, a na starcie i końcu jest niewidoczna", () => {
	const baza = regulaCss(".asteroida");
	const ogon = [...baza.matchAll(/(-?\d+)(?:px)? (-?\d+)(?:px)? 0 var/g)].map(
		(m) => [Number(m[1]), Number(m[2])],
	);
	assert.ok(ogon.length > 20);
	const maks = Math.max(...ogon.flat().map((v) => Math.abs(v)));
	const [koniecX, koniecY] = ogon.at(-1) ?? [];
	assert.equal(koniecX, -maks);
	// Tor w układzie elementu: zasięg w bok i pół zasięgu w dół, przez środek okna.
	assert.equal(koniecX / koniecY, 2);
	assert.match(
		baza,
		/transform: translate\(\s*calc\(-1 \* var\(--zasieg\)\),\s*calc\(-0\.5 \* var\(--zasieg\)\)\s*\)/,
	);
	const klatki = css.match(/@keyframes asteroida \{[\s\S]*?\n\}/)?.[0] ?? "";
	assert.match(klatki, /\s0% \{\s*opacity: 0;/);
	assert.match(
		klatki,
		/1\.5%,\s*100% \{\s*transform: translate\(var\(--zasieg\), calc\(0\.5 \* var\(--zasieg\)\)\);\s*opacity: 0;/,
	);
	assert.match(klatki, /opacity: 0\.5;/);
	// Poza przelotem (także przed pierwszym, w czasie --start) nie widać jej.
	assert.match(baza, /\sopacity: 0;/);
	assert.match(baza, /--zasieg: 5vw;/);
	assert.match(baza, /left: var\(--x\);\s*top: var\(--y\)/);
	// Obrót i odbicie to osobne właściwości: obejmują też przesunięcie z transform.
	const kierunki = {
		"z-lewej-w-dol": [2, 1],
		"z-lewej-w-gore": [2, -1],
		"z-prawej-w-dol": [-2, 1],
		"z-prawej-w-gore": [-2, -1],
		"z-gory": [-1, 2],
		"z-dolu": [1, -2],
	};
	const html = readFileSync(new URL("index.html", KOSMOS), "utf8");
	const klasy = [...html.matchAll(/class="asteroida ([\w-]+)"/g)].map(
		(m) => m[1],
	);
	assert.deepEqual([...klasy].sort(), Object.keys(kierunki).sort());
	for (const [klasa, kierunek] of Object.entries(kierunki)) {
		const regula = klasa === "z-lewej-w-dol" ? "" : regulaCss(`.${klasa}`);
		const [sx, sy] = (regula.match(/scale: (-?1) (-?1);/) ?? [0, 1, 1])
			.slice(1)
			.map(Number);
		const obrot =
			(Number(regula.match(/rotate: (-?\d+)deg/)?.[1] ?? 0) * Math.PI) / 180;
		const [x, y] = [2 * sx, sy];
		// Zasięg i miejsce są wspólne dla wszystkich kierunków.
		assert.doesNotMatch(regula, /--zasieg|left:|top:/, klasa);
		assert.deepEqual(
			[
				Math.round(x * Math.cos(obrot) - y * Math.sin(obrot)),
				Math.round(x * Math.sin(obrot) + y * Math.cos(obrot)),
			],
			kierunek,
			klasa,
		);
	}
	const miejsca = [
		...html.matchAll(/class="asteroida [^>]*--x: (\d+)%; --y: (\d+)%;/g),
	];
	assert.equal(miejsca.length, klasy.length);
	for (const [, x, y] of miejsca)
		for (const v of [Number(x), Number(y)])
			assert.ok(v >= 15 && v <= 85, `${x}% ${y}%`);
});

test("asteroidy: przelot trwa 0,4–0,6 s, a kolejne lecą co 4–7 s, nierówno", () => {
	const okres = zCss(/--czas-asteroid: (\d+)s/);
	const koniec = zCss(/@keyframes asteroida \{[\s\S]*?([\d.]+)%,\s*100%/);
	const przelot = (okres * koniec) / 100;
	assert.ok(przelot >= 0.4 && przelot <= 0.6, String(przelot));
	const html = readFileSync(new URL("index.html", KOSMOS), "utf8");
	const starty = [...html.matchAll(/class="asteroida [^>]*--start: ([\d.]+)s/g)]
		.map((m) => Number(m[1]))
		.sort((a, b) => a - b);
	assert.equal(starty.length, 6);
	const przerwy = starty.map(
		(t, i) => (starty[i + 1] ?? starty[0] + okres) - t,
	);
	for (const p of przerwy) assert.ok(p >= 4 && p <= 7, String(przerwy));
	assert.ok(new Set(przerwy.map((p) => p.toFixed(1))).size >= 4);
});

test("nieśmiałe gwiazdy: 8 w warstwie drobnych, każda mruga we własnym czasie", () => {
	const html = readFileSync(new URL("index.html", KOSMOS), "utf8");
	const drobne = html.match(/<div class="drobne">([\s\S]*?)<\/div>/)?.[1] ?? "";
	const gwiazdy = [
		...drobne.matchAll(
			/class="niesmiala"\s*style="[^"]*--czas: ([\d.]+)s; --start: -([\d.]+)s;/g,
		),
	];
	assert.equal(gwiazdy.length, 8);
	const czasy = gwiazdy.map((m) => Number(m[1]));
	for (const czas of czasy) assert.ok(czas >= 6 && czas <= 11, String(czasy));
	assert.equal(new Set(czasy).size, 8);
	assert.equal(new Set(gwiazdy.map((m) => m[2])).size, 8);
});

test("głębia: niższa planeta jest na wierzchu, a wyróżniona nad wszystkimi", () => {
	const [, srodek, zakres] =
		css.match(
			/z-index: round\(\s*(\d+) \+ (\d+) \* sin\(var\(--alfa\)\) \* var\(--orbita-y\),\s*1\s*\)/,
		) ?? [];
	assert.ok(Number(srodek) - Number(zakres) > 0);
	const wyroznione = [
		...css.matchAll(/\.miejsce:has\([^{]*\{[^}]*z-index: (\d+);/g),
	];
	assert.equal(wyroznione.length, 2);
	for (const [, z] of wyroznione)
		assert.ok(Number(z) > Number(srodek) + Number(zakres));
	assert.match(css, /\.planety \{\s*isolation: isolate;/);
});

test("najmniejsza wysokość jest na rodzicu układu, bo na kontenerze spłaszcza orbity", () => {
	const uklad = css.match(/^\.uklad \{[^}]*\}/m)?.[0] ?? "";
	assert.match(uklad, /container: uklad \/ size/);
	assert.doesNotMatch(uklad, /min-height/);
	assert.match(css, /\.scena \{\s*min-height: var\(--uklad-min\)/);
});
