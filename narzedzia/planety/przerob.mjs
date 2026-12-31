// Przerabia oryginały z oryginaly/planety/ (pobiera je pobierz.sh) na znaki 180×180 w strona/grafiki/planety/.
// Użycie: node narzedzia/planety/przerob.mjs [wzór]   – wzór z listy WZORY, domyślnie „kratka”.
// Wymaga ImageMagicka (`magick`).
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PLANETY } from "./lista.mjs";

const ZRODLA = fileURLToPath(new URL("../../oryginaly/planety/", import.meta.url));
const CEL = fileURLToPath(new URL("../../strona/grafiki/planety/", import.meta.url));

const N = 360; // rysunek roboczy: 6 punktów na piksel znaku 60 px
const OKRES = 24; // odstęp linii i kropek: 4 px na stronie
const S = Math.SQRT1_2;
const fala = (t) => Math.abs((((t % OKRES) + OKRES) % OKRES) / OKRES - 0.5) * 2;
const utnij = (v) => Math.min(1, Math.max(0, v));

// Próg 0..1: tusz jest tam, gdzie ciemność obrazu przekracza próg.
const WZORY = {
	kratka: (x, y) => Math.min(1, 1.35 * Math.min(fala((x + y) * S), fala((x - y) * S)) + 0.12),
	kropki: (x, y) => (2 + Math.cos((2 * Math.PI * x) / OKRES) + Math.cos((2 * Math.PI * y) / OKRES)) / 4,
	paski: (_x, y) => fala(y),
	"paski-skosne": (x, y) => fala((x + y) * S),
};

const wzor = process.argv[2] ?? "kratka";
if (!Object.hasOwn(WZORY, wzor)) throw new Error(`Nie ma wzoru „${wzor}”. Są: ${Object.keys(WZORY).join(", ")}`);
const prog = WZORY[wzor];

const pliki = readdirSync(ZRODLA);
const brak = PLANETY.filter((p) => !pliki.some((f) => f.startsWith(`${p.nr}.`)));
if (brak.length) throw new Error(`Brak oryginałów: ${brak.map((p) => p.nr).join(", ")}. Uruchom narzedzia/planety/pobierz.sh`);

mkdirSync(CEL, { recursive: true });
for (const { nr, nazwa, kadr, tlo } of PLANETY) {
	const plik = ZRODLA + pliki.find((f) => f.startsWith(`${nr}.`));
	const [W, H] = execFileSync("magick", ["identify", "-format", "%w %h", plik]).toString().split(" ").map(Number);
	const [cx, cy, d] = kadr;
	const bok = Math.round(d * W);
	const zn = (v) => (v < 0 ? `${v}` : `+${v}`);
	const wycinek = `${bok}x${bok}${zn(Math.round(cx * W - bok / 2))}${zn(Math.round(cy * H - bok / 2))}`;
	const px = execFileSync("magick", [
		plik, "-colorspace", "sRGB", "-type", "TrueColor", "-background", tlo, "-flatten",
		"-extent", wycinek, "+repage", "-resize", "90x90!", "-resize", `${N}x${N}!`, "-depth", "8", "rgb:-",
	], { maxBuffer: 1e8 });
	if (px.length !== N * N * 3) throw new Error(`${plik}: ${px.length} bajtów`);

	// Szarości rozciągnięte do pełnego kontrastu, ze środkiem jasności w okolicy 0,55
	const l = new Float32Array(N * N);
	const tarcza = [];
	for (let i = 0; i < l.length; i++) {
		l[i] = (0.3 * px[i * 3] + 0.59 * px[i * 3 + 1] + 0.11 * px[i * 3 + 2]) / 255;
		if (Math.hypot((i % N) - N / 2, Math.floor(i / N) - N / 2) < N * 0.47) tarcza.push(l[i]);
	}
	tarcza.sort((a, b) => a - b);
	const lo = tarcza[Math.floor(tarcza.length * 0.03)];
	const hi = tarcza[Math.floor(tarcza.length * 0.98)];
	const sr = Math.min(0.9, Math.max(0.1, (tarcza[tarcza.length >> 1] - lo) / (hi - lo)));
	const g = Math.min(2.2, Math.max(0.6, Math.log(0.55) / Math.log(sr)));

	const o = Buffer.alloc(N * N * 4);
	for (let y = 0; y < N; y++)
		for (let x = 0; x < N; x++) {
			const i = y * N + x;
			const r = Math.hypot(x - N / 2 + 0.5, y - N / 2 + 0.5);
			const ciemne = 0.08 + 0.8 * (1 - utnij((l[i] - lo) / (hi - lo)) ** g);
			let t = utnij((ciemne - prog(x, y)) * 9 + 0.5);
			t = Math.max(t, utnij(r - (N / 2 - 10) + 0.5)) * utnij(N / 2 - r);
			o.fill(17, i * 4, i * 4 + 3);
			o[i * 4 + 3] = t * 255;
		}
	execFileSync("magick", [
		"-size", `${N}x${N}`, "-depth", "8", "rgba:-", "-resize", "180x180", "-strip",
		"-define", "png:compression-level=9", `${CEL}${nazwa}.png`,
	], { input: o });
}
console.log(`Gotowe: ${PLANETY.length} planet, wzór „${wzor}”.`);
