// Przerabia oryginały z oryginaly/planety/ (pobiera je pobierz.sh) na małe pikselowe planety i słońce
// wersji kosmicznej: strona/kosmos/grafiki/. Użycie: node narzedzia/planety/piksele.mjs
// Plik planety to pionowy pasek klatek jej obrotu wokół osi, słońce to jeden obraz.
// Kolejność, boki i kolory planet bierze ze strona/logika.js, liczbę klatek z kosmos.css.
// Wymaga ImageMagicka (`magick`).
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { BOKI, KOLORY, PLANETY as KOLEJNOSC } from "../../strona/logika.js";
import { PLANETY } from "./lista.mjs";

const ZRODLA = fileURLToPath(new URL("../../oryginaly/planety/", import.meta.url));
const CEL = fileURLToPath(new URL("../../strona/kosmos/grafiki/", import.meta.url));
const css = readFileSync(new URL("../../strona/kosmos/kosmos.css", import.meta.url), "utf8");
const KLATKI = Number(css.match(/--klatki: (\d+);/)?.[1]);
const ODSTEP = Number(css.match(/--odstep-klatek: (\d+)px;/)?.[1]);
if (!KLATKI || !ODSTEP) throw new Error("Brak --klatki albo --odstep-klatek w kosmos.css");

const BOK_SLONCA = 72;
// Tarcza zdjęcia, z którego czytane są klatki, w pikselach; na piksel klatki PROBKI × PROBKI punktów.
const BOK_ZDJECIA = 256;
const PROBKI = 4;
// Brzeg półkuli (90° od środka) czytany jest z 65° na zdjęciu: dalej jest ono ciemne i ściśnięte.
const BRZEG = 65 / 90;
// Jaka część dużych plam jasności (cień i przyciemnione brzegi zdjęcia) jest usuwana na środku
// tarczy i przy jej brzegu; jak duże są te plamy.
const WYROWNANIE = [0.55, 1];
const PLAMA = 0.22;

const rgb = (hex) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
const miks = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const utnij = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const NOC = rgb("#0a0820");
const BIEL = rgb("#ffffff");

// Kolory od cienia do światła
const paletaPlanety = (c) => [
	miks(c, NOC, 0.86), miks(c, NOC, 0.68), miks(c, NOC, 0.42), c, miks(c, BIEL, 0.35), miks(c, BIEL, 0.65),
];
const PALETA_SLONCA = ["#d9481c", "#ff7a2e", "#ffa44f", "#ffd06a", "#fff27a"].map(rgb);

// Światło pada z lewej z góry; r = odległość od środka tarczy, t = jasność zdjęcia
const swiatloPlanety = (t, x, y, r) =>
	utnij((-0.6 * x - 0.42 * y + 0.68 * Math.sqrt(1 - r * r)) * 1.05) * (0.5 + 0.62 * t);
const swiatloSlonca = (t, _x, _y, r) => 0.95 - 0.75 * r ** 4 + (t - 0.5) * 0.4;

// Progi mieszania sąsiednich kolorów (macierz Bayera 4×4) – stąd „kratka” na przejściach
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

/** Miejsce piksela na tarczy o boku n: x, y od -1 do 1. */
const miejsce = (i, n) => {
	const x = ((i % n) + 0.5 - n / 2) / (n / 2);
	const y = (Math.floor(i / n) + 0.5 - n / 2) / (n / 2);
	return { x, y, r: Math.hypot(x, y) };
};

/** Jasność tarczy ze zdjęcia, zmniejszonej do n × n. */
function wczytaj({ plik, kadr, tlo, obroc = 0 }, n) {
	const [W, H] = execFileSync("magick", ["identify", "-format", "%w %h", plik]).toString().split(" ").map(Number);
	const [cx, cy, d] = kadr;
	const bok = Math.round(d * W);
	const zn = (v) => (v < 0 ? `${v}` : `+${v}`);
	const wycinek = `${bok}x${bok}${zn(Math.round(cx * W - bok / 2))}${zn(Math.round(cy * H - bok / 2))}`;
	const px = execFileSync("magick", [
		plik, "-colorspace", "sRGB", "-type", "TrueColor", "-background", tlo, "-flatten",
		"-extent", wycinek, "+repage", "-rotate", `${obroc}`, "-filter", "Box", "-resize", `${n}x${n}!`, "-depth", "8", "rgb:-",
	], { maxBuffer: 1e8 });
	if (px.length !== n * n * 3) throw new Error(`${plik}: ${px.length} bajtów`);
	return Float32Array.from({ length: n * n }, (_, i) =>
		(0.3 * px[i * 3] + 0.59 * px[i * 3 + 1] + 0.11 * px[i * 3 + 2]) / 255);
}

/** Wartość obrazu n × n w punkcie x, y od -1 do 1, wygładzona między pikselami. */
function odczytaj(obraz, n, x, y) {
	const px = utnij(((x + 1) * n) / 2 - 0.5, 0, n - 1.001);
	const py = utnij(((y + 1) * n) / 2 - 0.5, 0, n - 1.001);
	const i = Math.floor(py) * n + Math.floor(px);
	const [a, b] = [px % 1, py % 1];
	return (obraz[i] * (1 - a) + obraz[i + 1] * a) * (1 - b) + (obraz[i + n] * (1 - a) + obraz[i + n + 1] * a) * b;
}

/** Usuwa ze zdjęcia część dużych plam jasności, żeby cień z niego nie wędrował po tarczy. */
function wyrownaj(zdjecie) {
	const n = 40;
	const punkty = [];
	for (let i = 0; i < n * n; i++) {
		const { x, y, r } = miejsce(i, n);
		if (r < 0.92) punkty.push({ x, y, v: odczytaj(zdjecie, BOK_ZDJECIA, x, y) });
	}
	const srednia = punkty.reduce((s, p) => s + p.v, 0) / punkty.length;
	const plamy = Float32Array.from({ length: n * n }, (_, i) => {
		const m = miejsce(i, n);
		let suma = 0;
		let wagi = 0;
		for (const { x, y, v } of punkty) {
			const waga = Math.exp(-((x - m.x) ** 2 + (y - m.y) ** 2) / (2 * PLAMA ** 2));
			suma += waga * v;
			wagi += waga;
		}
		return suma / wagi;
	});
	return zdjecie.map((v, i) => {
		const { x, y, r } = miejsce(i, BOK_ZDJECIA);
		const [srodek, brzeg] = WYROWNANIE;
		const ile = srodek + (brzeg - srodek) * utnij((r - 0.4) / 0.45);
		return v - ile * (odczytaj(plamy, n, x, y) - srednia);
	});
}

/** Jasność tarczy n × n po obrocie o kąt: dla każdego piksela punkt kuli i jego miejsce na zdjęciu. */
function obroc(zdjecie, n, kat) {
	const [c, s] = [Math.cos(kat), Math.sin(kat)];
	return Float32Array.from({ length: n * n }, (_, i) => {
		const m = miejsce(i, n);
		if (m.r > 1) return 0;
		let suma = 0;
		for (let p = 0; p < PROBKI ** 2; p++) {
			const d = miejsce(p, PROBKI);
			let x = m.x + d.x / n;
			let y = m.y + d.y / n;
			const r = Math.max(1, Math.hypot(x, y));
			x /= r;
			y /= r;
			const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
			const px = x * c - z * s;
			// Zdjęcie ma jedną półkulę; tylna (pz < 0) jest jej lustrzanym odbiciem.
			const pz = Math.abs(x * s + z * c);
			const odSrodka = Math.hypot(px, y);
			const skala = odSrodka < 1e-6 ? 0 : Math.sin(Math.atan2(odSrodka, pz) * BRZEG) / odSrodka;
			suma += odczytaj(zdjecie, BOK_ZDJECIA, px * skala, y * skala);
		}
		return suma / PROBKI ** 2;
	});
}

/**
 * Koloruje klatki, wszystkie z tym samym kontrastem, i zapisuje je jedna pod drugą.
 * odstep: przezroczyste wiersze na klatkę, po połowie nad nią i pod nią.
 */
function zapisz(klatki, { n, cel, paleta, swiatlo, odstep = 0 }) {
	const tarcza = klatki.flatMap((l) => [...l].filter((_, i) => miejsce(i, n).r < 0.9)).sort((a, b) => a - b);
	const lo = tarcza[Math.floor(tarcza.length * 0.04)];
	const hi = tarcza[Math.floor(tarcza.length * 0.96)];

	const wysokosc = (n + odstep) * klatki.length;
	const o = Buffer.alloc(n * wysokosc * 4);
	klatki.forEach((l, nr) => {
		const poczatek = (nr * (n + odstep) + odstep / 2) * n;
		for (let i = 0; i < l.length; i++) {
			const { x, y, r } = miejsce(i, n);
			if (r > 1) continue;
			const s = utnij(swiatlo(utnij((l[i] - lo) / (hi - lo)), x, y, r)) * (paleta.length - 1);
			const nizszy = Math.floor(s);
			const prog = BAYER[(Math.floor(i / n) % 4) * 4 + ((i % n) % 4)];
			const k = utnij(nizszy + (s - nizszy > prog ? 1 : 0), 0, paleta.length - 1);
			o.set([...paleta[k], 255], (poczatek + i) * 4);
		}
	});
	execFileSync("magick", [
		"-size", `${n}x${wysokosc}`, "-depth", "8", "rgba:-", "-strip", "-define", "png:compression-level=9", cel,
	], { input: o });
}

const pliki = readdirSync(ZRODLA);
mkdirSync(CEL, { recursive: true });
KOLEJNOSC.forEach((nazwa, i) => {
	const p = PLANETY.find((q) => q.nazwa === nazwa);
	const plik = p && pliki.find((f) => f.startsWith(`${p.nr}.`));
	if (!plik) throw new Error(`Brak oryginału planety „${nazwa}”. Uruchom narzedzia/planety/pobierz.sh`);
	const n = BOKI[i % BOKI.length];
	const zdjecie = wyrownaj(wczytaj({ ...p, kadr: p.kadrObrotu ?? p.kadr, plik: ZRODLA + plik }, BOK_ZDJECIA));
	zapisz(
		Array.from({ length: KLATKI }, (_, k) => obroc(zdjecie, n, (2 * Math.PI * k) / KLATKI)),
		{ n, odstep: ODSTEP, cel: `${CEL}${nazwa}.png`, paleta: paletaPlanety(rgb(KOLORY[i % KOLORY.length])), swiatlo: swiatloPlanety },
	);
});
zapisz(
	[wczytaj({ plik: `${ZRODLA}slonce.jpg`, kadr: [0.5, 0.507, 0.79], tlo: "black" }, BOK_SLONCA)],
	{ n: BOK_SLONCA, cel: `${CEL}slonce.png`, paleta: PALETA_SLONCA, swiatlo: swiatloSlonca },
);
console.log(`Gotowe: ${KOLEJNOSC.length} planet i słońce.`);
