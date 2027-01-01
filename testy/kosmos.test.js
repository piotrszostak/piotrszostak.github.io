import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import {
	BOKI,
	blisko,
	bokKamyka,
	czasLuku,
	GALAKTYKA,
	gwiazdyGalaktyki,
	KAMYK,
	KOLORY,
	kamykiLuku,
	kamykiOrbity,
	LUKI,
	miejsceKamyka,
	obwodElipsy,
	orbityUkladu,
	PAS,
	PLANETY,
	projektyDoWidoku,
	ROZRZUT_LUKOW,
	ROZRZUT_WLASNYCH,
	rozklad,
	rozrzutKamykow,
	TEMPO,
	WLASNE_ORBITY,
	WSPOLNE_ORBITY,
	WYGLAD_WLASNYCH,
	WYGLAD_WSPOLNYCH,
	zGlebia,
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

test("rozkład: do 8 projektów każda planeta ma własną orbitę, duża nie jest szybsza od małej", () => {
	assert.deepEqual(rozklad(0), []);
	assert.deepEqual(orbityUkladu(0), []);
	for (let n = 1; n <= 8; n++) {
		const miejsca = rozklad(n);
		assert.equal(orbityUkladu(n).length, n);
		assert.deepEqual(
			miejsca.map((m) => m.orbita),
			Array.from({ length: n }, (_, i) => i + 1),
		);
		const okrazenia = miejsca.map((m) => TEMPO.planety[m.tempo - 1]);
		const duze = okrazenia.filter((_, i) => i % 2 === 0);
		const male = okrazenia.filter((_, i) => i % 2 === 1);
		assert.ok(Math.min(...duze) >= Math.max(0, ...male), `n=${n}`);
		// Od trzech projektów w użyciu są wszystkie trzy tempa.
		const ile = [600 / 9, 600 / 7, 600 / 5].map(
			(czas) => okrazenia.filter((o) => o === czas).length,
		);
		assert.equal(ile[0] + ile[1] + ile[2], n);
		if (n >= 3) assert.ok(Math.min(...ile) >= 1, `n=${n}: ${ile}`);
		if (n === 6) assert.deepEqual(ile, [2, 2, 2]);
	}
	// Ten sam podział wybiera duże planety w CSS.
	assert.match(
		css,
		/\.miejsce:nth-child\(odd\) \{\s*--pole-szer: var\(--pole-szer-duze\)/,
	);
});

test("rozkład: od 9 projektów trzy orbity, a im bliżej słońca, tym mniej planet", () => {
	for (let n = 9; n <= 24; n++) {
		assert.equal(orbityUkladu(n), WSPOLNE_ORBITY);
		const naOrbicie = [0, 0, 0];
		for (const { orbita } of rozklad(n)) naOrbicie[orbita - 1]++;
		const [a, b, c] = naOrbicie;
		assert.equal(a + b + c, n);
		assert.ok(a > 0 && a < b && b < c, `n=${n}: ${naOrbicie}`);
	}
});

test("rozkład od 9 projektów: kąty równo na każdej orbicie, w kolejności projektów; zewnętrzna od góry, inne przesunięte", () => {
	for (let n = 9; n <= 24; n++) {
		const miejsca = rozklad(n);
		const ostatnia = Math.max(...miejsca.map((m) => m.orbita));
		for (let o = 1; o <= ostatnia; o++) {
			const katy = miejsca.filter((m) => m.orbita === o).map((m) => m.kat);
			const krok = 360 / katy.length;
			const start = o === ostatnia ? -90 : -90 + krok / 2;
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
// Wymiary grafik: słońce ma 60 px, planety najwyżej 48 px.
const PIKSELE_SLONCA = 60;
const PIKSELE_PLANETY = 48;
const PIKSEL = zCss(/--piksel: calc\(var\(--slonce\) \/ (\d+)\)/);
/**
 * Zasięg bliskiego blasku poza tarczę, w pikselach słońca. Daleki się nie liczy: jest prawie
 * przezroczysty i leży pod planetami, które mogą na niego wchodzić.
 */
const POSWIATA = zCss(/--zasieg-bliski: (\d+);/);
const BLASK_DALEKI = zCss(/--zasieg-daleki: (\d+);/);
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
const TYLKO_WLASNE = '\\.uklad:not\\(\\[data-orbity="wspolne"\\]\\) ';
const PROG_SLONCA = progUkladu(
	`${TYLKO_WLASNE}\\.slonce \\{\\s*--slonce: var\\(--slonce-duze\\)`,
);
const PROG_NAJWIEKSZEGO = progUkladu(
	`${TYLKO_WLASNE}\\.slonce \\{\\s*--slonce: var\\(--slonce-najwieksze\\)`,
);
const PROG_PLANET = progUkladu(
	`${TYLKO_WLASNE}:is\\(\\.orbita, \\.slonce, \\.miejsce\\)`,
);
const PROG_DUZEGO = zCss(/@container uklad \(min-height: (\d+)px\)/);
const MIN = zCss(/--uklad-min: (\d+)px/);
const MIN_TRZY = zCss(/--uklad-min-trzy: (\d+)px/);
const PROG = zCss(/@media \(width < (\d+)px\)/);
const POD_SLONCEM = zCss(/--pod-sloncem: (\d+)px/);
const KROK_W_DOL = zCss(/--krok-w-dol: (\d+)px/);
const OD_SRODKA = zCss(/--od-srodka: (\d+)cqi/) / 100;
const OD_SRODKA_MAKS = zCss(/--od-srodka-maks: (\d+)px/);
const SPLASZCZENIE = zCss(/--splaszczenie: ([\d.]+);/);
const WYROWNANIE = zCss(/--wyrownanie: ([\d.]+);/);
const MARGINES = zCss(/--o24: (\d+)px/);
const OBRYS = 8;
const POCHYLENIE = zCss(/--pochylenie: (-\d+)deg;/);
const POCHYLENIE_WASKIE = zCss(/--pochylenie-waskie: (-\d+)deg;/);

/**
 * Rozmiary, które CSS wybiera dla układu.
 * @param {number} n
 * @param {number} szer
 * @param {number} wys
 */
function rozmiary(n, szer, wys) {
	const od = (/** @type {{ szer: number, wys: number }} */ prog) =>
		n <= 8 && szer >= prog.szer && wys >= prog.wys;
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
 * Środek planety względem środka słońca.
 * @param {import("../strona/logika.js").Orbita} orbita
 * @param {number} stopnie
 * @param {number} szer
 * @param {number} wys
 * @param {ReturnType<typeof rozmiary>["duze"]} duze
 */
function naOrbicie({ x, y, przechyl }, stopnie, szer, wys, duze) {
	const rad = (stopnie * Math.PI) / 180;
	const skos = (przechyl * Math.PI) / 180;
	const ex = (Math.cos(rad) * x * (szer - duze.szer)) / 2;
	const ey = (Math.sin(rad) * y * (wys - duze.gora - duze.dol)) / 2;
	return {
		x: ex * Math.cos(skos) - ey * Math.sin(skos),
		y: ex * Math.sin(skos) + ey * Math.cos(skos),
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
	const orbity = orbityUkladu(n);
	const { promien, poswiata, male, duze } = rozmiary(n, szer, wys);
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
		const { x, y } = naOrbicie(
			orbity[miejsca[i].orbita - 1],
			stopnie,
			szer,
			wys,
			duze,
		);
		const px = sx + x;
		const py = sy + y;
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

test("do 8 projektów: żadna planeta nie dotyka słońca, z miejscem na obrys fokusu", () => {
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

/**
 * Tarcza każdej planety.
 * @param {number} n
 * @param {number} szer
 * @param {number} wys
 * @param {(miejsce: import("../typy").Miejsce) => number} kat
 */
function tarcze(n, szer, wys, kat) {
	const { male, duze } = rozmiary(n, szer, wys);
	const orbity = orbityUkladu(n);
	return rozklad(n).map((m, i) => ({
		...naOrbicie(orbity[m.orbita - 1], kat(m), szer, wys, duze),
		r: (i % 2 === 0 && duze !== male ? OBRAZ_DUZY : OBRAZ) / 2,
	}));
}

/** Odstępy tarcz wszystkich par. @param {ReturnType<typeof tarcze>} t */
const odstepyTarcz = (t) =>
	t.flatMap((a, i) =>
		t.slice(i + 1).map((b) => Math.hypot(a.x - b.x, a.y - b.y) - a.r - b.r),
	);

test("stojące planety (ograniczone animacje): do 8 projektów tarcze nie zachodzą na siebie", () => {
	for (const [szer, wys] of UKLADY)
		for (let n = 2; n <= 8; n++)
			assert.ok(
				Math.min(...odstepyTarcz(tarcze(n, szer, wys, (m) => m.kat))) >= 0,
				`n=${n}, ${szer}×${wys}`,
			);
});

/** Kąt planety po `t` sekundach. @param {import("../typy").Miejsce} m @param {number} t */
const katPo = ({ kat, tempo, k, faza, amplituda }, t) =>
	kat +
	(360 * t) / TEMPO.planety[tempo - 1] +
	amplituda *
		Math.sin(2 * Math.PI * ((k * t) / TEMPO.rytm) + (faza * Math.PI) / 180);

test("do 8 projektów planety mijają się pojedynczo w całym cyklu 600 s", () => {
	// Największa część czasu z dwiema parami nachodzących tarcz, w % dla kolejnych UKLADY.
	/** @type {Record<number, number[]>} */
	const DWIE_PARY = {
		5: [0.1, 0, 0, 0],
		6: [5.6, 0, 0, 0],
		7: [13, 0.5, 1, 0],
		8: [10.5, 0, 0.7, 0],
	};
	for (let n = 1; n <= 8; n++)
		UKLADY.forEach(([szer, wys], u) => {
			let dwie = 0;
			let maks = 0;
			for (let t = 0; t < 600; t += 0.25) {
				const pary = odstepyTarcz(
					tarcze(n, szer, wys, (m) => katPo(m, t)),
				).filter((o) => o < 0).length;
				maks = Math.max(maks, pary);
				if (pary >= 2) dwie += 0.25;
			}
			const opis = `n=${n}, ${szer}×${wys}: ${dwie / 6}%, najwięcej par ${maks}`;
			assert.ok(maks <= 2, opis);
			assert.ok(dwie / 6 <= (DWIE_PARY[n]?.[u] ?? 0), opis);
		});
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
			const { promien, male, duze } = rozmiary(8, szer, wys);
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

test("grafiki słońca mają wymiary, na które liczy CSS", () => {
	for (const [nazwa, bok] of /** @type {[string, number][]} */ ([
		["slonce", PIKSEL],
		["blask-bliski", PIKSEL + 2 * POSWIATA],
		["blask-daleki", PIKSEL + 2 * BLASK_DALEKI],
	])) {
		const png = readFileSync(new URL(`grafiki/${nazwa}.png`, KOSMOS));
		// Szerokość i wysokość z nagłówka PNG.
		assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [bok, bok]);
	}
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

/** Animacje krążenia z reguły .uklad: nazwa, czas w sekundach, liczba skoków i pełnych obrotów. */
const KRAZENIE = new Map(
	[
		...(css.match(/\.uklad \{\s*animation:([^;]*);/)?.[1] ?? "").matchAll(
			/([\w-]+)\s+var\((--[\w-]+)\)\s+steps\((\d+)\)\s+infinite/g,
		),
	].map(([, nazwa, czas, skoki]) => [
		nazwa,
		{
			czas: zCss(new RegExp(`${czas}: (\\d+)s;`)),
			skoki: Number(skoki),
			obroty: Number(
				css.match(new RegExp(`--${nazwa}: (\\d+)turn;`))?.[1] ?? 1,
			),
		},
	]),
);
/** Czas jednego okrążenia. */
const czasKrazenia = (/** @type {string} */ nazwa) => {
	const animacja = KRAZENIE.get(nazwa);
	assert.ok(animacja, `brak animacji ${nazwa}`);
	return animacja.czas / animacja.obroty;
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
		"planety-4",
		"planety-5",
		"rytm",
	]);
	for (const [nazwa, { czas, skoki, obroty }] of KRAZENIE) {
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
				`@keyframes ${nazwa} \\{\\s*to \\{\\s*--${nazwa}: ${obroty === 1 ? "360deg" : `${obroty}turn`};\\s*\\}`,
			),
		);
	}
	// Wahanie wraca do początku razem z rytmem tylko przy całkowitym k.
	for (let n = 1; n <= 24; n++)
		for (const { k } of rozklad(n)) assert.ok(Number.isInteger(k) && k > 0);
});

test("krążenie: czasy w CSS te same co w logice, od 9 projektów dalsza orbita wolniej, kamyki własnym tempem", () => {
	const planety = [1, 2, 3, 4, 5].map((t) => czasKrazenia(`planety-${t}`));
	assert.deepEqual(planety, TEMPO.planety);
	assert.equal(czasKrazenia("rytm"), TEMPO.rytm);
	for (const { orbita, tempo } of rozklad(9))
		assert.equal(TEMPO.planety[tempo - 1], [75, 120, 165][orbita - 1]);
	const kamyki = [1, 2, 3].map((o) => czasKrazenia(`kamyki-${o}`));
	assert.equal(new Set([...planety, ...kamyki]).size, 8);
	for (const t of [1, 2, 3, 4, 5])
		assert.match(
			css,
			new RegExp(
				`\\.miejsce\\[data-tempo="${t}"\\] \\{\\s*--obieg: var\\(--planety-${t}\\)`,
			),
		);
	["3n \\+ 1", "3n \\+ 2", "3n"].forEach((dziecko, i) => {
		assert.match(
			css,
			new RegExp(
				`\\.elipsa:nth-child\\(${dziecko} of \\.elipsa\\) \\{\\s*--obrot: var\\(--kamyki-${i + 1}\\)`,
			),
		);
	});
});

test("wyróżniona planeta podświetla swoją orbitę, osobno pod myszą i z fokusem", () => {
	for (let o = 1; o <= WLASNE_ORBITY.length; o++)
		for (const stan of [":is\\(:focus-visible, \\.wskazane\\)", "\\.pod-mysza"])
			assert.match(
				css,
				new RegExp(
					`\\.uklad:has\\(\\[data-orbita="${o}"\\] \\.planeta${stan}\\)\\s*\\.elipsa\\[data-orbita="${o}"\\]`,
				),
			);
});

test("wahanie: prędkość 0,55–1,45 średniej, bez cofania, a każda planeta orbity ma inny rytm", () => {
	const { rytm } = TEMPO;
	for (let n = 1; n <= 24; n++) {
		const miejsca = rozklad(n);
		for (const miejsce of miejsca) {
			const { k, amplituda } = miejsce;
			assert.ok(amplituda > 0 && amplituda <= 12);
			const obieg = TEMPO.planety[miejsce.tempo - 1];
			const kat = (/** @type {number} */ t) => katPo(miejsce, t);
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
		for (const orbita of WLASNE_ORBITY) {
			const { duze } = rozmiary(8, szer, wys);
			for (let kat = 0; kat < 360; kat++) {
				const { x: tx, y: ty } = naOrbicie(orbita, kat, szer, wys, duze);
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

test("po bokach słońca jest miejsce na pas planetoid, a wspólne orbity się nie stykają", () => {
	for (const [szer, wys] of UKLADY)
		for (const n of [8, 9]) {
			const { promien, poswiata, duze } = rozmiary(n, szer, wys);
			const osie = orbityUkladu(n).map(({ x, y }) => ({
				x: (x * (szer - duze.szer)) / 2,
				y: (y * (wys - duze.gora - duze.dol)) / 2,
			}));
			const opis = `n=${n}, ${szer}×${wys}`;
			if (n === 9)
				for (let o = 1; o < osie.length; o++)
					assert.ok(
						osie[o].x - osie[o - 1].x >= OBRYS &&
							osie[o].y - osie[o - 1].y >= OBRYS,
						opis,
					);
			const najblizsza = Math.min(...osie.map((o) => o.x));
			const pas = najblizsza - duze.szer / 2 - promien - poswiata;
			assert.ok(pas >= 100, `${opis}: ${pas}`);
		}
});

test("własne orbity: każda ma inny kształt, pochylenie w stronę galaktyki, a szerokości są wyraźnie różne", () => {
	for (const { x, y, przechyl } of WLASNE_ORBITY) {
		assert.ok(x >= 0.68 && x <= 1 && y >= 0.87 && y <= 1);
		// Znak ten sam co galaktyka, kąt najwyżej 6° od niej.
		assert.ok(przechyl < 0 && Math.abs(przechyl - POCHYLENIE) <= 6);
	}
	for (const pole of /** @type {const} */ (["x", "przechyl"]))
		assert.equal(new Set(WLASNE_ORBITY.map((o) => o[pole])).size, 8);
	const szerokosci = WLASNE_ORBITY.map((o) => o.x).sort((a, b) => a - b);
	assert.ok(szerokosci[7] - szerokosci[0] >= 0.3);
	// Sąsiednie na liście różnią się najbardziej, więc widać to już przy kilku projektach.
	WLASNE_ORBITY.slice(1).forEach(({ x }, i) => {
		assert.ok(Math.abs(x - WLASNE_ORBITY[i].x) >= 0.07, `${i + 1}`);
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

/**
 * Planety w wąskim oknie: miejsce względem słońca i elipsa, której pas przez nie przechodzi.
 * Wzory przepisane z reguł wąskiego okna w kosmos.css.
 * @param {number} okno
 * @param {number} n
 */
function lukiTelefonu(okno, n) {
	const bok = Math.min(OD_SRODKA * (okno - 2 * MARGINES), OD_SRODKA_MAKS);
	const przechyl = (POCHYLENIE_WASKIE * Math.PI) / 180;
	return Array.from({ length: n }, (_, i) => {
		const x = i % 2 === 0 ? -bok : bok;
		const y = SLONCE / 2 + POD_SLONCEM + GORA + i * KROK_W_DOL - WYROWNANIE * x;
		const wzdluz = x * Math.cos(przechyl) + y * Math.sin(przechyl);
		const wPoprzek = y * Math.cos(przechyl) - x * Math.sin(przechyl);
		const rx = Math.hypot(wzdluz, wPoprzek / SPLASZCZENIE);
		const odchyl = LUKI[i % LUKI.length].rozrzut * ROZRZUT_LUKOW;
		return {
			x,
			y,
			wzdluz,
			wPoprzek,
			rx,
			ry: SPLASZCZENIE * rx,
			dx: odchyl,
			dy: odchyl,
			przechyl,
		};
	});
}

test("wąskie okno: planeta leży na środku swojej elipsy, a orbity rosną prawie równo", () => {
	for (const wzor of [
		/--w-bok: calc\(var\(--strona\) \* var\(--bok\)\);/,
		/\) -\s*var\(--wyrownanie\) \*\s*var\(--w-bok\)\s*\);/,
		/\.luk \{[^}]*--przechyl: var\(--pochylenie-waskie\);/,
		/--rx: hypot\(var\(--wzdluz\), var\(--w-poprzek\) \/ var\(--splaszczenie\)\);/,
		/--ry: calc\(var\(--splaszczenie\) \* var\(--rx\)\);/,
	])
		assert.match(css, wzor);
	for (const okno of [320, 375, 430, 768, PROG - 1]) {
		const luki = lukiTelefonu(okno, 12);
		for (const luk of luki) {
			const kat = Math.atan2(luk.wPoprzek / luk.ry, luk.wzdluz / luk.rx);
			const miejsce = miejsceKamyka({ kat, odchyl: 0 }, luk, 0);
			assert.ok(Math.abs(miejsce.x - luk.x) <= 0.51, `${okno}`);
			assert.ok(Math.abs(miejsce.y - luk.y) <= 0.51, `${okno}`);
		}
		const kroki = luki.slice(1).map(({ ry }, i) => ry - luki[i].ry);
		assert.ok(
			Math.max(...kroki) <= (okno <= 430 ? 1.1 : 1.3) * Math.min(...kroki),
			`${okno}: ${kroki}`,
		);
	}
});

test("wąskie okno: głębia od słońca do ostatniej planety, sama planeta ma pełną", () => {
	const skala = zCss(/--skala-daleka-waskie: ([\d.]+);/);
	assert.match(
		css,
		/--glebia-od: calc\(var\(--slonce-male\) \/ 2 \+ var\(--pod-sloncem\)\);/,
	);
	const od = SLONCE / 2 + POD_SLONCEM;
	for (const okno of [320, 375, 430, PROG - 1])
		for (let n = 1; n <= 12; n++) {
			const luki = lukiTelefonu(okno, n);
			const koniec =
				od + GORA + (n - 1) * KROK_W_DOL - WYROWNANIE * Math.abs(luki[0].x);
			const glebie = luki.map(({ y }) => blisko(y, od, koniec));
			const opis = `n=${n}, ${okno}: ${glebie}`;
			assert.ok((glebie.at(-1) ?? 0) >= 1 - 1e-9, opis);
			glebie.slice(1).forEach((g, i) => {
				assert.ok(g > glebie[i], opis);
			});
			if (n >= 4 && okno <= 430)
				assert.ok(zGlebia(skala, glebie[0]) <= 0.76, opis);
			assert.equal(blisko(-SLONCE, od, koniec), 0);
		}
});

test("wąskie okno: łuk ma odcień elipsy o tym samym numerze", () => {
	for (let o = 2; o <= WLASNE_ORBITY.length; o++)
		assert.match(
			css,
			new RegExp(
				`:is\\(\\.elipsa, \\.luk\\)\\[data-orbita="${o}"\\] \\{\\s*--odcien:`,
			),
		);
});

test("wąskie okno: planety nie dotykają siebie ani słońca i mieszczą się na szerokość", () => {
	for (const okno of [320, 375, 430, 768, PROG - 1])
		for (let n = 1; n <= 12; n++) {
			const szer = okno - 2 * MARGINES;
			const pola = lukiTelefonu(okno, n).map((luk) => {
				const x = szer / 2 + luk.x;
				const y = SLONCE / 2 + luk.y;
				return { l: x - SZER / 2, p: x + SZER / 2, g: y - GORA, d: y + DOL };
			});
			const opis = `n=${n}, okno ${okno}`;
			for (const { l, p } of pola)
				assert.ok(l >= OBRYS && p <= szer - OBRYS, opis);
			// Wysokość układu z CSS.
			const wys =
				SLONCE +
				POD_SLONCEM +
				GORA +
				DOL +
				(n - 1) * KROK_W_DOL +
				WYROWNANIE * OD_SRODKA_MAKS;
			assert.ok(Math.max(...pola.map((pole) => pole.d)) <= wys, opis);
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

test("wąskie okno: nieśmiałe gwiazdy leżą w przerwach między orbitami, poza planetami", () => {
	assert.match(
		css,
		/@media \(width < 860px\) \{[\s\S]*?\n\t\.tw \{\s*display: none;/,
	);
	const html = readFileSync(new URL("index.html", KOSMOS), "utf8");
	const warstwa = html.match(/id="gwiazdy"[^>]*>([\s\S]*?)<\/div>/)?.[1] ?? "";
	const gwiazdy = [
		...warstwa.matchAll(
			/class="niesmiala"\s*style="[^"]*left: (\d+)%; top: (?:(\d+)px|calc\((\d+)px - (\d+)vw\));/g,
		),
	].map(([, lewo, stale, od, vw]) => ({
		lewo: Number(lewo) / 100,
		od: Number(stale ?? od),
		vw: Number(vw ?? 0) / 100,
	}));
	assert.equal(gwiazdy.length, 5);
	assert.equal(gwiazdy.length, warstwa.split('"niesmiala"').length - 1);
	// Od lewego górnego rogu: 3 px gwiazdy i ramiona po 3 px.
	const [RAMIE, BOK] = [3, 3];
	for (const okno of [320, 360, 375, 430, 600, 768, PROG - 1]) {
		const luki = lukiTelefonu(okno, 12);
		for (const { lewo, od, vw } of gwiazdy) {
			const x = okno * (lewo - 0.5);
			const y = od - vw * okno - SLONCE / 2;
			const opis = `okno ${okno}, ${lewo}, ${od}`;
			for (const luk of luki) {
				for (let st = 0; st < 360; st += 0.25) {
					const kat = (st * Math.PI) / 180;
					const punkt = miejsceKamyka({ kat, odchyl: 0 }, luk, 0);
					if (Math.abs(punkt.x - x) > RAMIE + BOK) continue;
					const luz =
						Math.abs(punkt.y - y - BOK / 2) - luk.dy - RAMIE - BOK / 2;
					assert.ok(luz >= OBRYS, `${opis}: ${luz}`);
				}
				const obok = Math.max(
					luk.x - SZER / 2 - (x + BOK + RAMIE),
					x - RAMIE - (luk.x + SZER / 2),
				);
				const nad = Math.max(
					luk.y - GORA - (y + BOK + RAMIE),
					y - RAMIE - (luk.y + DOL),
				);
				assert.ok(Math.max(obok, nad) >= 0, `${opis}: planeta`);
			}
		}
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
	[PAS, ...WYGLAD_WLASNYCH, ...WYGLAD_WSPOLNYCH, ...LUKI].forEach(
		(wyglad, ziarno) => {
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
		},
	);
});

test("każda wspólna orbita wygląda inaczej: dalsza rzadsza, druga ma najwięcej dużych, rozrzut w granicach", () => {
	assert.equal(WYGLAD_WSPOLNYCH.length, 3);
	const [a, b, c] = WYGLAD_WSPOLNYCH;
	assert.ok(a.coIle < b.coIle && b.coIle < c.coIle);
	assert.ok(b.duze > a.duze && b.duze > c.duze);
	for (const { rozrzut } of [...WYGLAD_WSPOLNYCH, ...LUKI])
		assert.ok(rozrzut > 0 && rozrzut <= 1);
	assert.equal(new Set(LUKI.map((l) => l.coIle)).size, LUKI.length);
});

test("własne orbity: pasy 2–3 razy szersze od wspólnych, każdy inny, razem najwyżej 1500 kamyków", () => {
	assert.equal(WYGLAD_WLASNYCH.length, WLASNE_ORBITY.length);
	for (const { rozrzut } of WYGLAD_WLASNYCH) {
		const odchyl = rozrzut * ROZRZUT_WLASNYCH;
		assert.ok(odchyl >= 14 && odchyl <= 21, String(odchyl));
	}
	for (const pole of /** @type {const} */ ([
		"coIle",
		"srednie",
		"duze",
		"rozrzut",
	]))
		assert.equal(new Set(WYGLAD_WLASNYCH.map((w) => w[pole])).size, 8, pole);
	const { duze } = rozmiary(8, UKLAD_SZER, 1000);
	const ile = WLASNE_ORBITY.reduce(
		(suma, { x, y }, i) =>
			suma +
			obwodElipsy(
				(x * (UKLAD_SZER - duze.szer)) / 2,
				(y * (1000 - duze.gora - duze.dol)) / 2,
			) /
				WYGLAD_WLASNYCH[i].coIle,
		PAS.ile,
	);
	assert.ok(ile <= 1500, String(ile));
});

test("obwód: koło dokładnie, spłaszczona elipsa prawie jak dwie średnice", () => {
	assert.ok(Math.abs(obwodElipsy(100, 100) - 200 * Math.PI) < 1e-9);
	assert.ok(Math.abs(obwodElipsy(100, 0) / 400 - 1) < 0.01);
	assert.equal(obwodElipsy(0, 0), 0);
});

test("miejsce kamyka: obrót przesuwa zgodnie z zegarem, odchył w obu osiach, całe piksele", () => {
	const kamyk = { kat: 0, odchyl: 1, wielkosc: 0 };
	const orbita = { rx: 200, ry: 100, dx: 7, dy: 5, przechyl: 0 };
	assert.deepEqual(miejsceKamyka(kamyk, orbita, 0), { x: 207, y: 0 });
	assert.deepEqual(miejsceKamyka(kamyk, orbita, Math.PI / 2), { x: 0, y: 105 });
	const { x, y } = miejsceKamyka({ ...kamyk, odchyl: -0.3 }, orbita, 1);
	assert.ok(Number.isInteger(x) && Number.isInteger(y));
	// Przechylenie zgodnie z zegarem, jak u planet w CSS.
	assert.deepEqual(
		miejsceKamyka(kamyk, { ...orbita, przechyl: Math.PI / 2 }, 0),
		{ x: 0, y: 207 },
	);
	const { x: px, y: py } = miejsceKamyka(
		kamyk,
		{ ...orbita, przechyl: Math.PI / 6 },
		Math.PI / 2,
	);
	assert.deepEqual([px, py], [Math.round(-52.5), 91]);
});

test("miejsce gwiazdy: wysokość nad dyskiem przechyla się razem z nim", () => {
	const gwiazda = { kat: 0, odchyl: 0.5, z: 10 };
	const dysk = { rx: 0, ry: 0, dx: 200, dy: 100, przechyl: 0 };
	assert.deepEqual(miejsceKamyka(gwiazda, dysk, 0), { x: 100, y: 10 });
	assert.deepEqual(
		miejsceKamyka(gwiazda, { ...dysk, przechyl: Math.PI / 2 }, 0),
		{ x: -10, y: 100 },
	);
});

test("galaktyka: zawsze ta sama, gwiazdy między środkiem a brzegiem, znane barwy i jasności", () => {
	for (const ile of [5000, 9000]) {
		const gwiazdy = gwiazdyGalaktyki(ile);
		assert.equal(gwiazdy.length, ile);
		assert.deepEqual(gwiazdy, gwiazdyGalaktyki(ile));
		for (const { odchyl, bok } of gwiazdy) {
			assert.ok(odchyl >= GALAKTYKA.srodek - 1e-9, String(odchyl));
			// Najdłuższe ramię z największym rozrzutem: 0,2 + 0,9 + 1,5 · 0,04.
			assert.ok(odchyl <= 1.16 + 1e-9, String(odchyl));
			assert.ok(bok >= 2 && bok <= 5);
		}
		// Gwiazdy jednego koloru idą po kolei, żeby płótno rzadko zmieniało pędzel.
		const grupy = gwiazdy.map(({ barwa, jasnosc }) => 10 * barwa + jasnosc);
		assert.deepEqual(
			grupy,
			grupy.toSorted((a, b) => a - b),
		);
		assert.deepEqual(
			[...new Set(gwiazdy.map(({ barwa }) => barwa))],
			[0, 1, 2, 3, 4],
		);
		assert.deepEqual(
			[...new Set(gwiazdy.map(({ jasnosc }) => jasnosc))].sort(),
			[0, 1, 2, 3],
		);
	}
});

test("galaktyka: po odwinięciu spirali gwiazdy skupiają się wokół tylu kierunków, ile jest ramion", () => {
	for (const ile of [5000, 9000]) {
		const { ramiona } = GALAKTYKA;
		const katy = gwiazdyGalaktyki(ile).map(
			({ kat, odchyl }) =>
				kat + GALAKTYKA.skret * Math.log(odchyl / GALAKTYKA.poczatekRamion),
		);
		// Od 0 (równo dookoła) do 1 (dokładnie `n` równo rozstawionych kierunków).
		const skupienie = (/** @type {number} */ n) =>
			Math.hypot(
				katy.reduce((suma, k) => suma + Math.cos(n * k), 0),
				katy.reduce((suma, k) => suma + Math.sin(n * k), 0),
			) / ile;
		assert.ok(skupienie(ramiona) > 0.4, `${ramiona}: ${skupienie(ramiona)}`);
		for (let n = 1; n < ramiona; n++)
			assert.ok(skupienie(n) < 0.1, `${ramiona}, ${n}: ${skupienie(n)}`);
	}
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

/**
 * Kwadraty największych kamyków na brzegu pasa, dookoła orbity.
 * @param {{ rx: number, ry: number, dx: number, dy: number, przechyl: number }} orbita
 * @param {number} odchyl
 */
const brzegPasa = (orbita, odchyl) =>
	Array.from({ length: 1440 }, (_, i) =>
		miejsceKamyka({ kat: (i * Math.PI) / 720, odchyl, wielkosc: 2 }, orbita, 0),
	);

test("pas planetoid leży między poświatą słońca a orbitami", () => {
	const min = 1 - PAS.rozrzut;
	const maks = 1 + PAS.rozrzut;
	for (const [szer, wys] of [...UKLADY, [PROG - 2 * MARGINES - 17, MIN]])
		for (const n of [8, 9]) {
			if (n === 9 && wys < MIN_TRZY) continue;
			const { duze, promien, poswiata } = rozmiary(n, szer, wys);
			const rx = szer / 2 - duze.szer / 2;
			const ry = (wys - duze.gora - duze.dol) / 2;
			const opis = `${szer}×${wys}, n=${n}`;
			assert.ok(
				min * Math.min(PAS_X * rx, PAS_Y * ry) - DUZY_KAMYK >=
					promien + poswiata,
				opis,
			);
			for (const { x, y } of orbityUkladu(n))
				assert.ok(maks * PAS_X < x && maks * PAS_Y < y, opis);
		}
});

test("własne orbity: szerokie pasy kamyków nie wchodzą na poświatę słońca", () => {
	for (const [szer, wys] of [...UKLADY, [PROG - 2 * MARGINES - 17, MIN]]) {
		const { duze, promien, poswiata } = rozmiary(8, szer, wys);
		WLASNE_ORBITY.forEach(({ x, y, przechyl }, i) => {
			const odchyl = WYGLAD_WLASNYCH[i].rozrzut * ROZRZUT_WLASNYCH;
			const pas = {
				rx: (x * (szer - duze.szer)) / 2,
				ry: (y * (wys - duze.gora - duze.dol)) / 2,
				dx: odchyl,
				dy: odchyl,
				przechyl: (przechyl * Math.PI) / 180,
			};
			for (const k of brzegPasa(pas, -1))
				assert.ok(
					Math.hypot(
						Math.max(k.x, -k.x - DUZY_KAMYK, 0),
						Math.max(k.y, -k.y - DUZY_KAMYK, 0),
					) >=
						promien + poswiata + OBRYS,
					`${szer}×${wys}, orbita ${i + 1}`,
				);
		});
	}
});

/**
 * Najmniejszy odstęp między kwadratami największych kamyków na brzegach dwóch pasów,
 * w dowolnych miejscach obu orbit.
 * @param {Parameters<typeof brzegPasa>[0]} wewn
 * @param {Parameters<typeof brzegPasa>[0]} zewn
 */
function odstepPasow(wewn, zewn) {
	// Bez przechylenia wszystkie ćwiartki są takie same.
	const brzeg = (/** @type {typeof wewn} */ o, /** @type {number} */ odchyl) =>
		Array.from({ length: 721 }, (_, i) =>
			miejsceKamyka({ kat: (i * Math.PI) / 1440, odchyl, wielkosc: 2 }, o, 0),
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
	return osie.map((o) => ({ ...o, dx: rozrzut, dy: rozrzut, przechyl: 0 }));
};

test("od 9 projektów: pasy kamyków sąsiednich orbit nie zachodzą na siebie", () => {
	for (const [szer, wys] of UKLADY) {
		if (wys < MIN_TRZY) continue;
		const { duze } = rozmiary(9, szer, wys);
		const pasy = zRozrzutem(
			WSPOLNE_ORBITY.map(({ x, y }) => ({
				rx: (x * (szer - duze.szer)) / 2,
				ry: (y * (wys - duze.gora - duze.dol)) / 2,
			})),
		);
		for (let o = 1; o < pasy.length; o++) {
			const odstep = odstepPasow(pasy[o - 1], pasy[o]);
			// Orbity są tak blisko, że nawet bez rozrzutu nie ma tam 8 px.
			assert.ok(odstep > 0, `${szer}×${wys}, ${o}: ${odstep}`);
		}
	}
});

test("wąskie okno: łuki mają wąskie pasy z wyraźną przerwą", () => {
	for (const okno of [320, 375, 430, 768, PROG - 1]) {
		const luki = lukiTelefonu(okno, 12);
		for (const { dx } of luki) assert.ok(dx >= 14 && dx <= 18, String(dx));
		// Pochylenie jest wspólne, więc nie zmienia odstępów.
		const prosto = luki.map((luk) => ({ ...luk, przechyl: 0 }));
		for (let i = 1; i < luki.length; i++) {
			const odstep = odstepPasow(prosto[i - 1], prosto[i]);
			assert.ok(odstep >= (okno <= 430 ? 50 : 40), `${okno}, ${i}: ${odstep}`);
		}
	}
});

test("wąskie okno: na telefonie kamyki co najmniej tak gęsto jak na komputerze", () => {
	// Ile kamyków wypada na 100 × 100 px pola widocznego w oknie.
	const gestosc = (
		/** @type {import("../strona/logika.js").Kamyk[][]} */ kamyki,
		/** @type {Parameters<typeof miejsceKamyka>[1][]} */ pasy,
		/** @type {{ szer: number, wys: number, srodek: number }} */ pole,
	) =>
		pasy
			.flatMap((pas, i) => kamyki[i].map((k) => miejsceKamyka(k, pas, 0)))
			.filter(
				({ x, y }) =>
					Math.abs(x) <= pole.szer / 2 &&
					y >= -pole.srodek &&
					y <= pole.wys - pole.srodek,
			).length /
		((pole.szer * pole.wys) / 10000);
	const pasKamykow = (
		/** @type {{ rx: number, ry: number }} */ osie,
		/** @type {import("../strona/logika.js").Wyglad} */ wyglad,
		/** @type {number} */ i,
		losuj = kamykiOrbity,
	) => ({
		pas: {
			dx: wyglad.rozrzut * ROZRZUT_WLASNYCH,
			dy: wyglad.rozrzut * ROZRZUT_WLASNYCH,
			przechyl: 0,
			...osie,
		},
		kamyki: losuj(
			Math.round(obwodElipsy(osie.rx, osie.ry) / wyglad.coIle),
			i + 1,
			wyglad,
		),
	});
	for (const n of [4, 6, 8]) {
		const [szer, wys] = [1392, 733];
		const { duze } = rozmiary(n, szer, wys);
		const komputer = orbityUkladu(n).map(({ x, y }, i) =>
			pasKamykow(
				{
					rx: (x * (szer - duze.szer)) / 2,
					ry: (y * (wys - duze.gora - duze.dol)) / 2,
				},
				WYGLAD_WLASNYCH[i],
				i,
			),
		);
		const okno = 375;
		const telefon = lukiTelefonu(okno, n).map((luk, i) =>
			pasKamykow(luk, LUKI[i % LUKI.length], i, kamykiLuku),
		);
		const [naKomputerze, naTelefonie] = [
			gestosc(
				komputer.map((p) => p.kamyki),
				komputer.map((p) => p.pas),
				{ szer, wys, srodek: wys / 2 },
			),
			gestosc(
				telefon.map((p) => p.kamyki),
				telefon.map((p) => p.pas),
				{
					szer: okno,
					wys: SLONCE + POD_SLONCEM + n * KROK_W_DOL,
					srodek: SLONCE / 2,
				},
			),
		];
		// Pasy są wąskie, więc mimo takiej gęstości większość tła zostaje pusta.
		assert.ok(
			naTelefonie >= naKomputerze && naTelefonie <= 6.5 * naKomputerze,
			`n=${n}: ${naKomputerze} i ${naTelefonie}`,
		);
	}
});

test("planety lecą dalej pod myszą, a stają przy fokusie z klawiatury", () => {
	const zatrzymania = [
		...css.matchAll(/([^{}]*)\{\s*animation-play-state: paused;/g),
	].map(([, selektor]) => selektor);
	assert.ok(zatrzymania.some((s) => s.includes(".uklad:has(:focus-visible")));
	for (const selektor of zatrzymania) assert.doesNotMatch(selektor, /:hover/);
});

test("pod otwartą kartą nic nie staje", () => {
	const zatrzymania = [
		...css.matchAll(/([^{}]*)\{[^{}]*animation-play-state: paused;/g),
	].map(([, selektor]) => selektor);
	assert.ok(zatrzymania.length > 0);
	for (const selektor of zatrzymania) assert.doesNotMatch(selektor, /\.karta/);
});

test("wąskie okno: planeta obraca się w tę stronę, w którą suną kamyki jej łuku", async () => {
	const ruch =
		css.match(
			/@media \(width < \d+px\) and \(prefers-reduced-motion: no-preference\) \{[\s\S]*?\n\}/,
		)?.[0] ?? "";
	// Pod słońcem kąt rosnący zgodnie z zegarem to ruch w lewo.
	assert.match(ruch, /\n\t\.tarcza \{\s*animation-name: obrot-w-lewo;/);
	assert.match(css, /@keyframes obrot-w-lewo \{/);
	// Osie sąsiednich planet są przechylone na zmianę.
	const { PLANETY: grafiki } = await import("../skrypty-planet/lista.mjs");
	PLANETY.forEach((nazwa, i) => {
		const os = grafiki.find((g) => g.nazwa === nazwa)?.os ?? 0;
		assert.equal(Math.sign(os), i % 2 === 0 ? 1 : -1, nazwa);
	});
});

test("wąskie okno: kamyki łuków suną 15–25 px/s, na telefonie sąsiednie łuki trochę inaczej", () => {
	for (let okno = 320; okno < PROG; okno++) {
		// Prędkość przy planecie: pochodna miejsca na elipsie po kącie.
		const predkosci = lukiTelefonu(okno, 12).map(
			({ wzdluz, wPoprzek }, i) =>
				(2 *
					Math.PI *
					Math.hypot(wPoprzek / SPLASZCZENIE, SPLASZCZENIE * wzdluz)) /
				czasLuku(i),
		);
		predkosci.forEach((v, i) => {
			assert.ok(v >= 15 && v <= 25, `okno ${okno}, łuk ${i + 1}: ${v}`);
			if (okno <= 430 && i > 0)
				assert.ok(Math.abs(v - predkosci[i - 1]) >= 0.5, `okno ${okno}, ${i}`);
		});
	}
	// Przy całych sekundach i 15 skokach na sekundę wszystkie łuki skaczą w tych samych
	// chwilach, więc płótno rysuje się 15 razy na sekundę, a nie osobno dla każdego.
	for (let i = 0; i < 12; i++) assert.ok(Number.isInteger(czasLuku(i)));
	const js = readFileSync(new URL("kosmos.js", KOSMOS), "utf8");
	assert.match(js, /"--skoki", String\(15 \* czasLuku\(i\)\)/);
});

test("wąskie okno: wszystkie łuki suną zgodnie z zegarem, a stoją przy ograniczonych animacjach", () => {
	const ruch =
		css.match(
			/@media \(width < \d+px\) and \(prefers-reduced-motion: no-preference\) \{[\s\S]*?\n\}/,
		)?.[0] ?? "";
	const animacja =
		/\.luk \{\s*animation: luk calc\(var\(--czas\) \* 1s\) steps\(var\(--skoki\)\) -5ms infinite;/;
	assert.match(ruch, animacja);
	assert.doesNotMatch(ruch, /animation-direction/);
	assert.equal(css.match(/animation: luk /g)?.length, 1);
	assert.match(css, /@keyframes luk \{\s*to \{\s*--obrot: 360deg;/);
	assert.match(css, /@property --obrot \{\s*syntax: "<angle>";/);
});

test("galaktyka: 15 skoków na sekundę po pełnym kole, stoi przy ograniczonych animacjach", () => {
	const ruch =
		css.match(
			/@media \(prefers-reduced-motion: no-preference\) \{[\s\S]*?\n\}/,
		)?.[0] ?? "";
	const skoki = Number(
		ruch.match(
			/\.galaktyka \{\s*animation: galaktyka var\(--czas-galaktyki\) steps\((\d+)\) -5ms infinite;/,
		)?.[1],
	);
	assert.equal(skoki, 15 * zCss(/--czas-galaktyki: (\d+)s;/));
	assert.equal(css.match(/animation: galaktyka /g)?.length, 1);
	assert.match(css, /@keyframes galaktyka \{\s*to \{\s*--obrot: 360deg;/);
});

test("wąskie okno: kamyki łuku zawsze te same, w granicach i gęściej w środku pasa", () => {
	const kamyki = kamykiLuku(3000, 2, LUKI[0]);
	assert.deepEqual(kamykiLuku(3000, 2, LUKI[0]), kamyki);
	assert.notDeepEqual(kamykiLuku(3000, 3, LUKI[0]), kamyki);
	for (const { kat, odchyl } of kamyki) {
		assert.ok(kat >= 0 && kat < 2 * Math.PI);
		assert.ok(Math.abs(odchyl) <= 1);
	}
	const wSrodku = kamyki.filter(({ odchyl }) => Math.abs(odchyl) < 0.5).length;
	assert.ok(wSrodku > 0.7 * kamyki.length && wSrodku < 0.8 * kamyki.length);
});

test("wąskie okno: galaktyka jest pochylona tak samo jak łuki", () => {
	const waskie = css.slice(css.lastIndexOf("@media (width < 860px) {"));
	for (const selektor of [".galaktyka", ".luk"])
		assert.match(
			waskie,
			new RegExp(
				`\\n\\t\\${selektor} \\{[^}]*--przechyl: var\\(--pochylenie-waskie\\);`,
			),
		);
});

test("galaktyka i pas planetoid są pochylone tak samo", () => {
	for (const selektor of [".galaktyka", ".pas"])
		assert.match(
			css,
			new RegExp(`\\n\\${selektor} \\{[^}]*--przechyl: var\\(--pochylenie\\);`),
		);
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
			/z-index: round\(\s*(\d+) \+ (\d+) \* tan\(atan2\(var\(--ty\), 50cqb\)\),\s*1\s*\)/,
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

test("głębia: góra orbity daleko, środek w połowie, dół blisko", () => {
	const zasieg = zCss(/--zasieg-glebi: ([\d.]+);/);
	assert.match(
		css,
		/--glebia-od: calc\(-1 \* var\(--zasieg-glebi\) \* 50cqb\);\s*--glebia-do: calc\(var\(--zasieg-glebi\) \* 50cqb\);/,
	);
	assert.match(
		css,
		/--blisko: clamp\(\s*0,\s*tan\(\s*atan2\(\s*var\(--ty\) - var\(--glebia-od\),\s*var\(--glebia-do\) - var\(--glebia-od\)\s*\)\s*\),\s*1\s*\);/,
	);
	assert.equal(blisko(0, -300, 300), 0.5);
	assert.equal(blisko(-400, -300, 300), 0);
	assert.equal(blisko(400, -300, 300), 1);
	assert.equal(blisko(150, -300, 300), 0.75);
	assert.equal(zGlebia(0.65, 0), 0.65);
	assert.equal(zGlebia(0.65, 1), 1);
	// Na każdej orbicie planeta dochodzi prawie do obu końców.
	for (const [szer, wys] of UKLADY)
		for (const n of [8, 9])
			for (const orbita of orbityUkladu(n)) {
				// Wewnętrzna wspólna orbita jest dużo niższa od pozostałych.
				if (orbita === WSPOLNE_ORBITY[0]) continue;
				const { duze } = rozmiary(n, szer, wys);
				const glebie = Array.from({ length: 360 }, (_, kat) =>
					blisko(
						naOrbicie(orbita, kat, szer, wys, duze).y,
						(-zasieg * wys) / 2,
						(zasieg * wys) / 2,
					),
				);
				const opis = `${szer}×${wys}, ${orbita.x}`;
				assert.ok(Math.min(...glebie) <= 0.08, opis);
				assert.ok(Math.max(...glebie) >= 0.92, opis);
			}
});

test("głębia: brzegi tarczy na całych pikselach, a odstęp od nazwy stały", () => {
	assert.match(
		css,
		/--srednica: round\(\s*var\(--pelna-srednica\) \*\s*\(var\(--skala-daleka\) \+ \(1 - var\(--skala-daleka\)\) \* var\(--blisko\)\),\s*2px\s*\);/,
	);
	assert.match(
		css,
		/translate: 0 calc\(\(var\(--srednica\) - var\(--pelna-srednica\)\) \/ 2\);/,
	);
	for (const bok of BOKI)
		for (const skala of [SKALA_MALEJ, SKALA_DUZEJ]) {
			const pelna = 2 * bok * skala;
			// Nieparzysta różnica dałaby pół piksela u góry i u dołu, także przy pełnej głębi.
			assert.equal(pelna % 2, 0, `${bok}, ${skala}`);
		}
});

test("głębia: nie ma przejścia, a wyróżniona planeta ma pełną", () => {
	const wyroznione = [
		...css.matchAll(/\.miejsce:has\([^{]*\{([^}]*z-index: 1000;)/g),
	];
	assert.equal(wyroznione.length, 2);
	for (const [, regula] of wyroznione) assert.match(regula, /--blisko: 1;/);
	assert.match(
		css,
		/\.planeta \.tarcza,\s*\.nazwa \{\s*transition: transform [^,;]*;/,
	);
});

test("głębia kamyków: daleko mniejsze, najmniej 2 px, blisko jak bez głębi", () => {
	KAMYK.boki.forEach((bok, w) => {
		assert.equal(bokKamyka(w, 1), bok);
		assert.ok(bokKamyka(w, 0.65) < bok);
		assert.ok(bokKamyka(w, 0.65) >= 2);
	});
});

test("najmniejsza wysokość jest na rodzicu układu, bo na kontenerze spłaszcza orbity", () => {
	const uklad = css.match(/^\.uklad \{[^}]*\}/m)?.[0] ?? "";
	assert.match(uklad, /container: uklad \/ size/);
	assert.doesNotMatch(uklad, /min-height/);
	assert.match(css, /\.scena \{\s*min-height: var\(--uklad-min\)/);
});
