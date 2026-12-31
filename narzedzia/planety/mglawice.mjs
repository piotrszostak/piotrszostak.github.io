// Przerabia zdjęcia mgławic z oryginaly/planety/ (pobiera je pobierz.sh) na pikselowe tło wersji
// kosmicznej: strona/kosmos/grafiki/. Użycie: node narzedzia/planety/mglawice.mjs
// Wymaga ImageMagicka (`magick`).
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ZRODLA = fileURLToPath(new URL("../../oryginaly/planety/", import.meta.url));
const CEL = fileURLToPath(new URL("../../strona/kosmos/grafiki/", import.meta.url));
const W = 200;
const H = 170;

const rgb = (hex) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
const NIEBO = rgb("#05040c");
/** Kolor strony przygaszony niebem, żeby tło nie zagłuszało planet i napisów. */
const przygas = (hex, ile) => rgb(hex).map((v, i) => Math.round(v + (NIEBO[i] - v) * ile));
const utnij = (v) => Math.min(1, Math.max(0, v));

// Kolory od brzegu do środka
const MGLAWICE = [
	{
		plik: "mglawica-orion.jpg",
		cel: "mglawica-blekitna.png",
		paleta: [przygas("#5a4aa8", 0.8), przygas("#46b4f7", 0.7), przygas("#46b4f7", 0.52), przygas("#9fe8ff", 0.45)],
	},
	{
		plik: "mglawica-wise.jpg",
		cel: "mglawica-rozowa.png",
		paleta: [przygas("#5a4aa8", 0.8), przygas("#5a4aa8", 0.55), przygas("#ff9ad5", 0.62), przygas("#ff9ad5", 0.45)],
	},
];

// Progi mieszania sąsiednich kolorów, jak w piksele.mjs
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

for (const { plik, cel, paleta } of MGLAWICE) {
	const px = execFileSync("magick", [
		ZRODLA + plik, "-colorspace", "Gray", "-blur", "0x1", "-filter", "Box", "-resize", `${W}x${H}^`,
		"-gravity", "center", "-extent", `${W}x${H}`, "-depth", "8", "gray:-",
	]);
	if (px.length !== W * H) throw new Error(`${plik}: ${px.length} bajtów`);
	const jasnosci = [...px].sort((a, b) => a - b);
	const lo = jasnosci[Math.floor(px.length * 0.2)];
	const hi = jasnosci[Math.floor(px.length * 0.985)];

	const o = Buffer.alloc(W * H * 4);
	px.forEach((v, i) => {
		const x = i % W;
		const y = Math.floor(i / W);
		// Zanika ku brzegom, żeby nie było widać prostokąta zdjęcia.
		const r = Math.hypot(((x + 0.5) / W) * 2 - 1, ((y + 0.5) / H) * 2 - 1);
		const s = utnij((v - lo) / (hi - lo)) * utnij((1 - r) / 0.45) * paleta.length;
		const k = Math.min(paleta.length, Math.floor(s) + (s % 1 > BAYER[(y % 4) * 4 + (x % 4)] ? 1 : 0));
		if (k > 0) o.set([...paleta[k - 1], 255], i * 4);
	});
	execFileSync("magick", [
		"-size", `${W}x${H}`, "-depth", "8", "rgba:-", "-strip", "-define", "png:compression-level=9", CEL + cel,
	], { input: o });
}
console.log(`Gotowe: ${MGLAWICE.length} mgławice.`);
