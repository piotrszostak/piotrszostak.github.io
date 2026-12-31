// Przerabia oryginały z oryginaly/planety/ (pobiera je pobierz.sh) na małe pikselowe planety i słońce
// wersji kosmicznej: strona/kosmos/grafiki/. Użycie: node narzedzia/planety/piksele.mjs
// Kolejność i kolory planet bierze ze strona/logika.js. Wymaga ImageMagicka (`magick`).
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { KOLORY, PLANETY as KOLEJNOSC } from "../../strona/logika.js";
import { PLANETY } from "./lista.mjs";

const ZRODLA = fileURLToPath(new URL("../../oryginaly/planety/", import.meta.url));
const CEL = fileURLToPath(new URL("../../strona/kosmos/grafiki/", import.meta.url));

// Boki w pikselach rysunku; strona powiększa je całkowitą liczbę razy.
const BOKI = [48, 44, 48, 38, 44, 42];
const BOK_SLONCA = 72;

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

function rysuj({ plik, kadr, tlo, n, cel, paleta, swiatlo }) {
	const [W, H] = execFileSync("magick", ["identify", "-format", "%w %h", plik]).toString().split(" ").map(Number);
	const [cx, cy, d] = kadr;
	const bok = Math.round(d * W);
	const zn = (v) => (v < 0 ? `${v}` : `+${v}`);
	const wycinek = `${bok}x${bok}${zn(Math.round(cx * W - bok / 2))}${zn(Math.round(cy * H - bok / 2))}`;
	const px = execFileSync("magick", [
		plik, "-colorspace", "sRGB", "-type", "TrueColor", "-background", tlo, "-flatten",
		"-extent", wycinek, "+repage", "-filter", "Box", "-resize", `${n}x${n}!`, "-depth", "8", "rgb:-",
	], { maxBuffer: 1e8 });
	if (px.length !== n * n * 3) throw new Error(`${plik}: ${px.length} bajtów`);

	const miejsce = (i) => {
		const x = ((i % n) + 0.5 - n / 2) / (n / 2);
		const y = (Math.floor(i / n) + 0.5 - n / 2) / (n / 2);
		return { x, y, r: Math.hypot(x, y) };
	};
	const l = new Float32Array(n * n);
	const tarcza = [];
	for (let i = 0; i < l.length; i++) {
		l[i] = (0.3 * px[i * 3] + 0.59 * px[i * 3 + 1] + 0.11 * px[i * 3 + 2]) / 255;
		if (miejsce(i).r < 0.9) tarcza.push(l[i]);
	}
	tarcza.sort((a, b) => a - b);
	const lo = tarcza[Math.floor(tarcza.length * 0.04)];
	const hi = tarcza[Math.floor(tarcza.length * 0.96)];

	const o = Buffer.alloc(n * n * 4);
	for (let i = 0; i < l.length; i++) {
		const { x, y, r } = miejsce(i);
		if (r > 1) continue;
		const s = utnij(swiatlo(utnij((l[i] - lo) / (hi - lo)), x, y, r)) * (paleta.length - 1);
		const nizszy = Math.floor(s);
		const prog = BAYER[(Math.floor(i / n) % 4) * 4 + ((i % n) % 4)];
		const k = utnij(nizszy + (s - nizszy > prog ? 1 : 0), 0, paleta.length - 1);
		o.set([...paleta[k], 255], i * 4);
	}
	execFileSync("magick", [
		"-size", `${n}x${n}`, "-depth", "8", "rgba:-", "-strip", "-define", "png:compression-level=9", cel,
	], { input: o });
}

const pliki = readdirSync(ZRODLA);
mkdirSync(CEL, { recursive: true });
KOLEJNOSC.forEach((nazwa, i) => {
	const p = PLANETY.find((q) => q.nazwa === nazwa);
	const plik = p && pliki.find((f) => f.startsWith(`${p.nr}.`));
	if (!plik) throw new Error(`Brak oryginału planety „${nazwa}”. Uruchom narzedzia/planety/pobierz.sh`);
	rysuj({
		...p, plik: ZRODLA + plik, n: BOKI[i % BOKI.length], cel: `${CEL}${nazwa}.png`,
		paleta: paletaPlanety(rgb(KOLORY[i % KOLORY.length])), swiatlo: swiatloPlanety,
	});
});
rysuj({
	plik: `${ZRODLA}slonce.jpg`, kadr: [0.5, 0.507, 0.79], tlo: "black", n: BOK_SLONCA,
	cel: `${CEL}slonce.png`, paleta: PALETA_SLONCA, swiatlo: swiatloSlonca,
});
console.log(`Gotowe: ${KOLEJNOSC.length} planet i słońce.`);
