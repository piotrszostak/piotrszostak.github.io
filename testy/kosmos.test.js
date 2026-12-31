import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import {
	KOLORY,
	ORBITY,
	PLANETY,
	projektyDoWidoku,
	rozklad,
	sasiedni,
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

test("sąsiedni projekt zawija się na obu końcach, przy jednym zostaje on sam", () => {
	assert.equal(sasiedni(0, 1, 6), 1);
	assert.equal(sasiedni(3, -1, 6), 2);
	assert.equal(sasiedni(5, 1, 6), 0);
	assert.equal(sasiedni(0, -1, 6), 5);
	assert.equal(sasiedni(0, 1, 1), 0);
	assert.equal(sasiedni(0, -1, 1), 0);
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
const SLONCE = zCss(/--slonce-male: (\d+)px/);
const SLONCE_DUZE = zCss(/--slonce-duze: (\d+)px/);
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
 * Najmniejsze odstępy przy pełnym obrocie: między prostokątami planet i słońca (`sasiad`),
 * planet od brzegu układu (`brzeg`) i od okrągłej tarczy słońca (`tarcza`).
 * @param {number} n
 * @param {number} szer
 * @param {number} wys
 */
function luz(n, szer, wys) {
	const miejsca = rozklad(n);
	const orbity = ORBITY[Math.max(...miejsca.map((m) => m.orbita)) - 1];
	const promien = (wys >= PROG_DUZEGO ? SLONCE_DUZE : SLONCE) / 2;
	const sx = szer / 2;
	const sy = wys / 2 - (DOL - GORA) / 2;
	let sasiad = Number.POSITIVE_INFINITY;
	let brzeg = Number.POSITIVE_INFINITY;
	let tarcza = Number.POSITIVE_INFINITY;
	for (let obrot = 0; obrot < 360; obrot += 5) {
		const pola = miejsca.map(({ orbita, kat }) => {
			const rad = ((obrot + kat) * Math.PI) / 180;
			const { x, y } = orbity[orbita - 1];
			const px = sx + Math.cos(rad) * x * (szer / 2 - SZER / 2);
			const py = sy + Math.sin(rad) * y * (wys / 2 - (GORA + DOL) / 2);
			return {
				l: px - SZER / 2,
				p: px + SZER / 2,
				g: py - GORA,
				d: py + DOL,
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
	return { sasiad, brzeg, tarcza };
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
			const { sasiad, brzeg } = luz(n, szer, wys);
			const opis = `n=${n}, ${szer}×${wys}: ${sasiad}, ${brzeg}`;
			assert.ok(sasiad >= odstep, opis);
			assert.ok(brzeg >= -1e-9, opis);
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
			assert.ok(luz(n, szer, MIN).tarcza >= OBRYS, `n=${n}, ${szer}`);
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
