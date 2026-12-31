import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import {
	KAMYK,
	KOLORY,
	kamykiOrbity,
	miejsceKamyka,
	ORBITY,
	obwodElipsy,
	PAS,
	PLANETY,
	projektyDoWidoku,
	rozklad,
	rozrzutKamykow,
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

test("rozkład: kąty równo od góry, w kolejności projektów", () => {
	assert.deepEqual(rozklad(0), []);
	for (let n = 1; n <= 24; n++)
		rozklad(n).forEach((m, i) => {
			assert.ok(Math.abs(m.kat - (-90 + (i * 360) / n)) < 1e-9);
		});
});

test("rozkład: liczba orbit, a im bliżej słońca, tym mniej planet", () => {
	for (let n = 1; n <= 24; n++) {
		const ile = n <= 3 ? 1 : n <= 8 ? 2 : 3;
		const naOrbicie = Array(ile).fill(0);
		for (const { orbita } of rozklad(n)) naOrbicie[orbita - 1]++;
		assert.equal(
			naOrbicie.reduce((a, b) => a + b),
			n,
		);
		for (let o = 1; o < ile; o++)
			assert.ok(
				naOrbicie[o - 1] > 0 && naOrbicie[o - 1] < naOrbicie[o],
				`n=${n}: ${naOrbicie}`,
			);
	}
});

test("rozkład: planety wewnętrznej orbity są rozłożone dookoła", () => {
	for (let n = 4; n <= 24; n++) {
		const katy = rozklad(n)
			.filter((m) => m.orbita === 1)
			.map((m) => m.kat);
		const krok = 360 / n;
		const przerwy = katy.map((k, i) => (katy[i + 1] ?? katy[0] + 360) - k);
		assert.ok(
			Math.max(...przerwy) - Math.min(...przerwy) <= krok + 1e-9,
			`n=${n}: ${katy}`,
		);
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
 * Najmniejsze odstępy przy pełnym obrocie: między prostokątami planet i słońca (`sasiad`),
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
	for (let obrot = 0; obrot < 360; obrot += 5) {
		const pola = miejsca.map(({ orbita, kat }, i) => {
			const pole = i % 2 === 0 ? duze : male;
			const rad = ((obrot + kat) * Math.PI) / 180;
			const { x, y } = orbity[orbita - 1];
			const px = sx + Math.cos(rad) * x * (szer / 2 - duze.szer / 2);
			const py =
				sy + Math.sin(rad) * y * (wys / 2 - (duze.gora + duze.dol) / 2);
			return {
				l: px - pole.szer / 2,
				p: px + pole.szer / 2,
				g: py - pole.gora,
				d: py + pole.dol,
			};
		});
		for (const { l, p, g, d } of pola) {
			brzeg = Math.min(brzeg, l, g, szer - p, wys - d);
			const dx = Math.max(l - sx, sx - p, 0);
			const dy = Math.max(g - sy, sy - d, 0);
			tarcza = Math.min(tarcza, Math.hypot(dx, dy) - promien);
		}
		pola.push({
			l: sx - promien,
			p: sx + promien,
			g: sy - promien,
			d: sy + promien,
		});
		pola.forEach((a, i) => {
			for (const b of pola.slice(i + 1))
				sasiad = Math.min(
					sasiad,
					Math.max(a.l - b.p, b.l - a.p, a.g - b.d, b.g - a.d),
				);
		});
	}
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

test("do 8 projektów: planety nie dotykają siebie ani słońca, z miejscem na obrys fokusu", () => {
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

test("obrót planety przeskakuje o całe klatki, a pełny trwa około 20 s", () => {
	assert.match(css, /animation: obrot [^;]*steps\(var\(--klatki\)\) infinite/);
	const czasy = [...css.matchAll(/--czas-obrotu(?:-\w+)?: (\d+)s;/g)];
	assert.ok(czasy.length > 0);
	for (const [, s] of czasy) assert.ok(Math.abs(Number(s) - 20) <= 3, s);
});

test("krążenie ma 15 skoków na sekundę", () => {
	const skoki = zCss(/animation: krazenie [^;]*steps\((\d+)\)/);
	assert.equal(skoki / zCss(/--czas-obiegu: (\d+)s/), 15);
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
	assert.deepEqual(kamykiOrbity(300, 1), kamykiOrbity(300, 1));
	assert.deepEqual(kamykiOrbity(300, 1).slice(0, 100), kamykiOrbity(100, 1));
	assert.notDeepEqual(kamykiOrbity(100, 1), kamykiOrbity(100, 2));
	for (const ziarno of [0, 1, 2, 3, 12]) {
		const kamyki = kamykiOrbity(300, ziarno);
		for (const { kat, odchyl } of kamyki) {
			assert.ok(kat >= 0 && kat < 2 * Math.PI);
			assert.ok(odchyl >= -1 && odchyl <= 1);
		}
		const ile = KAMYK.boki.map(
			(_, w) => kamyki.filter(({ wielkosc }) => wielkosc === w).length / 300,
		);
		[0.55, 0.33, 0.12].forEach((udzial, w) => {
			assert.ok(Math.abs(ile[w] - udzial) < 0.03, `ziarno ${ziarno}: ${ile}`);
		});
		// Równo dookoła: nigdzie nie ma dziury na kilka kamyków.
		const katy = kamyki.map(({ kat }) => kat).sort((a, b) => a - b);
		const przerwy = katy.map(
			(k, i) => (katy[i + 1] ?? katy[0] + 2 * Math.PI) - k,
		);
		assert.ok(Math.max(...przerwy) < (3 * 2 * Math.PI) / 300);
	}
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

test("kometa: ogon mieści się poza oknem, a tor ma ten sam kąt co schodki ogona", () => {
	const tor = css.match(
		/translate\(-(\d+)px, calc\(-(\d+)vw - (\d+)px\)\)[\s\S]*?translate\(calc\(100vw \+ (\d+)px\), calc\((\d+)vw \+ (\d+)px\)\)/,
	);
	assert.ok(tor);
	const [x0, vw0, y0, x1, vw1, y1] = tor.slice(1).map(Number);
	const ogon = css.match(/(\d+)px -(\d+)px 0 var\(--w5\);/);
	assert.ok(ogon);
	const kat = Number(ogon[1]) / Number(ogon[2]);
	assert.equal(100 / (vw0 + vw1), kat);
	assert.equal((x0 + x1) / (y0 + y1), kat);
	assert.ok(Math.min(x0, x1) > Number(ogon[1]) + 4);
});

test("najmniejsza wysokość jest na rodzicu układu, bo na kontenerze spłaszcza orbity", () => {
	const uklad = css.match(/^\.uklad \{[^}]*\}/m)?.[0] ?? "";
	assert.match(uklad, /container: uklad \/ size/);
	assert.doesNotMatch(uklad, /min-height/);
	assert.match(css, /\.scena \{\s*min-height: var\(--uklad-min\)/);
});
