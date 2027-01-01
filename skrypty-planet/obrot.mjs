// Obrót planety z jednego zdjęcia tarczy: czysta logika dla piksele.mjs, bez ImageMagicka i plików.
// Zdjęcie i klatka to jasności kwadratu, wierszami; „powierzchnia” to funkcja punktu kuli (x w prawo,
// y w dół, z do patrzącego), która oddaje jasność.

// Na piksel klatki PROBKI × PROBKI punktów.
const PROBKI = 4;
// Brzeg półkuli (90° od środka) czytany jest z 65° na zdjęciu: dalej jest ono ciemne i ściśnięte.
const BRZEG = 65 / 90;
// Szew półkul leży najwyżej ZAKLADKA stopni od brzegu przedniej; WYGLADZENIE (też w stopniach)
// to ok. jeden piksel klatki – szersze rozmywa wzór.
const ZAKLADKA = 18;
const WYGLADZENIE = 3;

export const utnij = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const rad = (stopnie) => (stopnie * Math.PI) / 180;

/** Miejsce piksela na tarczy o boku n: x, y od -1 do 1. */
export const miejsce = (i, n) => {
	const x = ((i % n) + 0.5 - n / 2) / (n / 2);
	const y = (Math.floor(i / n) + 0.5 - n / 2) / (n / 2);
	return { x, y, r: Math.hypot(x, y) };
};

/** Wartość obrazu n × n w punkcie x, y od -1 do 1, wygładzona między pikselami. */
export function odczytaj(obraz, n, x, y) {
	const px = utnij(((x + 1) * n) / 2 - 0.5, 0, n - 1.001);
	const py = utnij(((y + 1) * n) / 2 - 0.5, 0, n - 1.001);
	const i = Math.floor(py) * n + Math.floor(px);
	const [a, b] = [px % 1, py % 1];
	return (obraz[i] * (1 - a) + obraz[i + 1] * a) * (1 - b) + (obraz[i + n] * (1 - a) + obraz[i + n + 1] * a) * b;
}

/** Punkt kuli na zdjęciu; z < 0 to pas tuż za brzegiem półkuli. */
function zeZdjecia(zdjecie, x, y, z) {
	const odSrodka = Math.hypot(x, y);
	const skala = odSrodka < 1e-6 ? 0 : Math.sin(Math.atan2(odSrodka, z) * BRZEG) / odSrodka;
	return odczytaj(zdjecie, Math.sqrt(zdjecie.length), x * skala, y * skala);
}

/** Tylna półkula jako lustrzane odbicie przedniej: bez szwu, ale z osią symetrii w 1/4 i 3/4 obrotu. */
export const zLustrem = (zdjecie) => (x, y, z) => zeZdjecia(zdjecie, x, y, Math.abs(z));

/** Tylna półkula to to samo albo osobne zdjęcie, widziane od tyłu i przekręcone o kąt tyl (stopnie). */
export function bezLustra(zdjecie, tyl, zdjecieTylu = zdjecie) {
	const [c, s] = [Math.cos(rad(tyl)), Math.sin(rad(tyl))];
	const przod = (x, y, z) => zeZdjecia(zdjecie, x, y, z);
	const zaplecze = (x, y, z) => zeZdjecia(zdjecieTylu, -x * c + y * s, x * s + y * c, -z);
	const szew = znajdzSzew(przod, zaplecze);
	return (x, y, z) => {
		const kierunek = (Math.atan2(y, x) / rad(1) + 360) % 360;
		const k = Math.floor(kierunek);
		const brzeg = szew[k % 360] + (szew[(k + 1) % 360] - szew[k % 360]) * (kierunek - k);
		const t = utnij((Math.atan2(Math.hypot(x, y), z) / rad(1) - brzeg) / WYGLADZENIE + 0.5);
		if (t === 0) return przod(x, y, z);
		if (t === 1) return zaplecze(x, y, z);
		return przod(x, y, z) * (1 - t) + zaplecze(x, y, z) * t;
	};
}

/**
 * Zamknięty szew najmniejszej różnicy (jak w „image quilting”): dla każdego stopnia wokół środka
 * tarczy odległość od środka w stopniach. Liczony wokół tarczy, więc bieguny są zwykłym jego punktem.
 */
function znajdzSzew(przod, zaplecze) {
	const W = 2 * ZAKLADKA + 1;
	const koszt = Array.from({ length: 360 }, (_, f) =>
		Array.from({ length: W }, (_, w) => {
			const od = rad(90 - ZAKLADKA + w);
			const p = [Math.cos(rad(f)) * Math.sin(od), Math.sin(rad(f)) * Math.sin(od), Math.cos(od)];
			return (przod(...p) - zaplecze(...p)) ** 2;
		}));
	let najlepszy = { suma: Number.POSITIVE_INFINITY, szew: [] };
	// Każdy początek osobno, bo szew ma wrócić tam, skąd wyszedł.
	for (let start = 0; start < W; start++) {
		let sumy = Array(W).fill(Number.POSITIVE_INFINITY);
		sumy[start] = koszt[0][start];
		const skad = [];
		for (let f = 1; f <= 360; f++) {
			const z = Array.from({ length: W }, (_, w) =>
				[w - 1, w + 1].reduce((a, b) => ((sumy[b] ?? Number.POSITIVE_INFINITY) < sumy[a] ? b : a), w));
			sumy = z.map((a, w) => sumy[a] + koszt[f % 360][w]);
			skad.push(z);
		}
		if (sumy[start] >= najlepszy.suma) continue;
		const szew = Array(360);
		let w = start;
		for (let f = 359; f >= 0; f--) {
			w = skad[f][w];
			szew[f] = 90 - ZAKLADKA + w;
		}
		najlepszy = { suma: sumy[start], szew };
	}
	return najlepszy.szew;
}

/**
 * Jasność tarczy n × n po obrocie o kąt, przed nałożeniem światła.
 * os: przechył osi obrotu w radianach; dodatni wychyla górny biegun w prawo (zgodnie z zegarem).
 */
export function obroc(powierzchnia, n, kat, os = 0) {
	const [c, s] = [Math.cos(kat), Math.sin(kat)];
	const [co, so] = [Math.cos(os), Math.sin(os)];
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
			// Najpierw punkt ekranu wraca do planety o pionowej osi, potem obrót wokół tej osi.
			const xo = x * co + y * so;
			const yo = y * co - x * so;
			suma += powierzchnia(xo * c - z * s, yo, xo * s + z * c);
		}
		return suma / PROBKI ** 2;
	});
}

/** Korelacja klatki n × n z jej odbiciem lewo–prawo: 1 to pełna symetria. */
export function symetria(klatka, n) {
	const tarcza = [...klatka.keys()].filter((i) => miejsce(i, n).r < 0.9);
	const srednia = tarcza.reduce((s, i) => s + klatka[i], 0) / tarcza.length;
	let wspolna = 0;
	let calosc = 0;
	for (const i of tarcza) {
		const odbity = i - (i % n) + n - 1 - (i % n);
		wspolna += (klatka[i] - srednia) * (klatka[odbity] - srednia);
		calosc += (klatka[i] - srednia) ** 2;
	}
	return calosc ? wspolna / calosc : 1;
}

/** Najciemniejsza i najjaśniejsza jasność tarczy we wszystkich klatkach, bez 4% skrajnych z każdej strony. */
export function zakres(klatki, n) {
	const tarcza = klatki.flatMap((l) => [...l].filter((_, i) => miejsce(i, n).r < 0.9)).sort((a, b) => a - b);
	return [tarcza[Math.floor(tarcza.length * 0.04)], tarcza[Math.floor(tarcza.length * 0.96)]];
}

/**
 * Siła wzoru jako część zakresu jasności: odchylenie od średniej wiersza, bo poziome pasy i tak są
 * symetryczne, liczone ze średnich 3 × 3, bo w drobnym ziarnie osi symetrii nie widać.
 */
export function kontrast(klatka, n, [lo, hi]) {
	let suma = 0;
	let ile = 0;
	for (let w = 1; w < n - 1; w++) {
		const wiersz = [];
		for (let k = 1; k < n - 1; k++) {
			const i = w * n + k;
			if (miejsce(i, n).r >= 0.9) continue;
			const okolica = [-n, 0, n].flatMap((d) => [i + d - 1, i + d, i + d + 1]);
			wiersz.push(okolica.reduce((s, j) => s + klatka[j], 0) / 9);
		}
		const srednia = wiersz.reduce((s, v) => s + v, 0) / wiersz.length;
		for (const v of wiersz) suma += (v - srednia) ** 2;
		ile += wiersz.length;
	}
	return Math.sqrt(suma / ile) / (hi - lo);
}

/** Najwyższa symetria wśród klatek; z równie symetrycznych wybiera tę o silniejszym wzorze. */
export function najwyzszaSymetria(klatki, n) {
	const zakresKlatek = zakres(klatki, n);
	const symetrie = klatki.map((k) => symetria(k, n));
	const ile = Math.max(...symetrie);
	return klatki
		.map((k, nr) => ({ nr, ile, wzor: symetrie[nr] > ile - 0.01 ? kontrast(k, n, zakresKlatek) : 0 }))
		.reduce((a, b) => (b.wzor > a.wzor ? b : a));
}
