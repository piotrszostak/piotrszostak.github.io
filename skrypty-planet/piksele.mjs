// Przerabia oryginały z oryginaly/planety/ (pobiera je pobierz.sh) na małe pikselowe planety i słońce
// wersji kosmicznej: strona/kosmos/grafiki/.
// Użycie: node skrypty-planet/piksele.mjs [nazwy planet albo slonce] [--sprawdz]
// Z nazwami przerabia tylko je; --sprawdz tylko wypisuje symetrię planet, bez zapisu.
// Plik planety to pionowy pasek klatek jej obrotu wokół osi (liczy je obrot.mjs), słońce to jeden obraz
// tarczy i dwie warstwy blasku, policzone bez zdjęcia.
// Kolejność, boki i kolory planet bierze ze strona/logika.js, liczbę klatek z kosmos.css.
// Wymaga ImageMagicka (`magick`).
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { BOKI, KOLORY, PLANETY as KOLEJNOSC } from "../strona/logika.js";
import { PLANETY } from "./lista.mjs";
import { bezLustra, miejsce, najwyzszaSymetria, obroc, odczytaj, utnij, zakres, zLustrem } from "./obrot.mjs";

const ZRODLA = fileURLToPath(new URL("../oryginaly/planety/", import.meta.url));
const CEL = fileURLToPath(new URL("../strona/kosmos/grafiki/", import.meta.url));
const css = readFileSync(new URL("../strona/kosmos/kosmos.css", import.meta.url), "utf8");
const KLATKI = Number(css.match(/--klatki: (\d+);/)?.[1]);
const ODSTEP = Number(css.match(/--odstep-klatek: (\d+)px;/)?.[1]);
if (!KLATKI || !ODSTEP) throw new Error("Brak --klatki albo --odstep-klatek w kosmos.css");

const BOK_SLONCA = 60;
// Tarcza zdjęcia, z którego czytane są klatki, w pikselach
const BOK_ZDJECIA = 256;
// Jaka część dużych plam jasności (cień i przyciemnione brzegi zdjęcia) jest usuwana na środku
// tarczy i przy jej brzegu; jak duże są te plamy.
const WYROWNANIE = [0.55, 1];
const PLAMA = 0.22;
// Powyżej obu progów widać oś symetrii. Lustro daje 1, planety bez niego najwyżej 0,35; wzór
// mars-kanaly-1, najsłabszy, na którym oś przeszkadzała, ma z lustrem 0,181.
const PROG_SYMETRII = 0.8;
const PROG_WZORU = 0.18;

const rgb = (hex) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
const miks = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const NOC = rgb("#0a0820");
const BIEL = rgb("#ffffff");

// Kolory od cienia do światła
const paletaPlanety = (c) => [
	miks(c, NOC, 0.86), miks(c, NOC, 0.68), miks(c, NOC, 0.42), c, miks(c, BIEL, 0.35), miks(c, BIEL, 0.65),
];
const PALETA_SLONCA = ["#ff8a2e", "#ffa44f", "#ffc75c", "#ffe06a", "#fff27a", "#fffbd0"].map(rgb);
// Zasięg w pikselach słońca, ten sam co --zasieg-… w kosmos.css
const BLASKI = [
	{ nazwa: "blask-bliski", zasieg: 12, kolor: "#ffb04f", moc: 0.75, spadek: 1.4, stopnie: 4 },
	{ nazwa: "blask-daleki", zasieg: 28, kolor: "#ff7a2e", moc: 0.5, spadek: 1.7, stopnie: 5 },
];

// Światło pada z lewej z góry; r = odległość od środka tarczy, t = jasność zdjęcia
const swiatloPlanety = (t, x, y, r) =>
	utnij((-0.6 * x - 0.42 * y + 0.68 * Math.sqrt(1 - r * r)) * 1.05) * (0.5 + 0.62 * t);
const swiatloSlonca = (t, _x, _y, r) => 0.8 - 0.5 * r ** 5 + (t - 0.5) * 0.6;

// Progi mieszania sąsiednich kolorów (macierz Bayera 4×4) – stąd „kratka” na przejściach
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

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

/**
 * Koloruje klatki, wszystkie z tym samym kontrastem, i zapisuje je jedna pod drugą.
 * odstep: przezroczyste wiersze na klatkę, po połowie nad nią i pod nią.
 */
function zapisz(klatki, { n, cel, paleta, swiatlo, odstep = 0 }) {
	const [lo, hi] = zakres(klatki, n);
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

/**
 * Warstwa blasku słońca: jeden kolor, który gaśnie od brzegu tarczy. Mieszane są stopnie
 * przezroczystości, więc gwiazdy i kamyki prześwitują.
 */
function zapiszBlask({ nazwa, zasieg, kolor, moc, spadek, stopnie }) {
	const n = BOK_SLONCA + 2 * zasieg;
	const o = Buffer.alloc(n * n * 4);
	for (let i = 0; i < n * n; i++) {
		const odBrzegu = (miejsce(i, n).r * n - BOK_SLONCA) / 2;
		// Piksel pod tarczą, żeby między schodkami jej brzegu nie było szpar; głębiej pusto.
		if (odBrzegu < -2) continue;
		const s = utnij(1 - odBrzegu / zasieg) ** spadek * stopnie;
		const nizszy = Math.floor(s);
		const prog = BAYER[(Math.floor(i / n) % 4) * 4 + ((i % n) % 4)];
		const k = Math.min(stopnie, nizszy + (s - nizszy > prog ? 1 : 0));
		if (k) o.set([...rgb(kolor), Math.round((255 * moc * k) / stopnie)], i * 4);
	}
	execFileSync("magick", [
		"-size", `${n}x${n}`, "-depth", "8", "rgba:-", "-strip", "-define", "png:compression-level=9", `${CEL}${nazwa}.png`,
	], { input: o });
}

/** Wypisuje najwyższą symetrię lewo–prawo i ostrzega, gdy na wyraźnym wzorze widać jej oś. */
function wypiszSymetrie({ nazwa, tyl }, klatki, n) {
	const { nr, ile, wzor } = najwyzszaSymetria(klatki, n);
	const widac = tyl === undefined && ile > PROG_SYMETRII && wzor > PROG_WZORU;
	const uwaga = widac ? "  UWAGA: widać oś symetrii, dodaj tyl w lista.mjs" : "";
	console.log(`${nazwa.padEnd(20)} symetria ${ile.toFixed(2)} (klatka ${nr}), wzór ${wzor.toFixed(3)}${uwaga}`);
}

const { values: opcje, positionals: nazwy } = parseArgs({
	allowPositionals: true,
	options: { sprawdz: { type: "boolean" } },
});
const nieznana = nazwy.find((nazwa) => nazwa !== "slonce" && !KOLEJNOSC.includes(nazwa));
if (nieznana) throw new Error(`Nie ma planety „${nieznana}”`);

const pliki = readdirSync(ZRODLA);
mkdirSync(CEL, { recursive: true });
KOLEJNOSC.forEach((nazwa, i) => {
	if (nazwy.length && !nazwy.includes(nazwa)) return;
	const p = PLANETY.find((q) => q.nazwa === nazwa);
	const plik = p && pliki.find((f) => f.startsWith(`${p.nr}.`));
	if (!plik) throw new Error(`Brak oryginału planety „${nazwa}”. Uruchom skrypty-planet/pobierz.sh`);
	if (!Number.isFinite(p.os)) throw new Error(`Planeta „${nazwa}” nie ma przechyłu osi (os) w lista.mjs`);
	const n = BOKI[i % BOKI.length];
	const zKadru = (kadr) => wyrownaj(wczytaj({ ...p, kadr, plik: ZRODLA + plik }, BOK_ZDJECIA));
	const zdjecie = zKadru(p.kadrObrotu ?? p.kadr);
	const powierzchnia = p.tyl === undefined
		? zLustrem(zdjecie)
		: bezLustra(zdjecie, p.tyl, p.kadrTylu && zKadru(p.kadrTylu));
	const klatki = (os) =>
		Array.from({ length: KLATKI }, (_, k) => obroc(powierzchnia, n, (2 * Math.PI * k) / KLATKI, os));
	// Symetria jest liczona lewo–prawo, więc potrzebuje osobnych klatek o pionowej osi.
	wypiszSymetrie(p, klatki(0), n);
	if (opcje.sprawdz) return;
	zapisz(klatki((p.os * Math.PI) / 180), {
		n,
		odstep: ODSTEP,
		cel: `${CEL}${nazwa}.png`,
		paleta: paletaPlanety(rgb(KOLORY[i % KOLORY.length])),
		swiatlo: swiatloPlanety,
	});
});
if ((!nazwy.length || nazwy.includes("slonce")) && !opcje.sprawdz) {
	zapisz(
		[wczytaj({ plik: `${ZRODLA}slonce.jpg`, kadr: [0.5, 0.507, 0.79], tlo: "black" }, BOK_SLONCA)],
		{ n: BOK_SLONCA, cel: `${CEL}slonce.png`, paleta: PALETA_SLONCA, swiatlo: swiatloSlonca },
	);
	for (const blask of BLASKI) zapiszBlask(blask);
}
console.log(opcje.sprawdz ? "Sprawdzone, nic nie zapisano." : "Gotowe.");
