// Orbity z pikselowych kamyków: wszystkie na jednym płótnie, bo setki osobnych elementów
// przesuwanych 15 razy na sekundę obciążałyby przeglądarkę.

import {
	blisko,
	bokKamyka,
	KAMYK,
	kamykiLuku,
	kamykiOrbity,
	LUKI,
	miejsceKamyka,
	obwodElipsy,
	PAS,
	ROZRZUT_LUKOW,
	ROZRZUT_WLASNYCH,
	rozrzutKamykow,
	WYGLAD_WLASNYCH,
	WYGLAD_WSPOLNYCH,
	zGlebia,
} from "../logika.js";

// W kolejności KAMYK.boki.
const KOLORY_KAMYKOW = ["--kamyk-maly", "--kamyk-sredni", "--kamyk-duzy"];

// Tyle skoków jasności między najdalszym a najbliższym kamykiem.
const STOPNIE_JASNOSCI = 5;

/** @param {string} stopnie z CSS, np. "-3deg" */
export const naRadiany = (stopnie) =>
	(Number.parseFloat(stopnie) * Math.PI) / 180;

/** @param {CSSStyleDeclaration} styl */
export const maAnimacje = (styl) => styl.animationName !== "none";

/**
 * Rysuje kamyki na orbitach i sam odświeża je przy krążeniu i zmianie rozmiaru.
 * @param {HTMLElement} uklad z animacjami krążenia w szerokim oknie
 * @param {HTMLElement[]} linie niewidoczne elementy, z których CSS daje środek, osie, przechylenie, kolory i kąt orbit
 * @param {HTMLCanvasElement} plotno
 * @returns {() => void} przerysowanie w następnej klatce, po zmianie wyróżnienia
 */
export function pokazKamyki(uklad, linie, plotno) {
	const pedzel = /** @type {CanvasRenderingContext2D} */ (
		plotno.getContext("2d")
	);
	const stylUkladu = getComputedStyle(uklad);
	/** @type {ReturnType<typeof zmierzPasy>} */
	let pasy = [];
	let gestosc = 1;
	let narysowaneKaty = "";
	let odswiez = false;
	let klatkaCzeka = false;

	function zmierzPasy() {
		// CSS ukrywa orbity z drugiego układu (szerokiego albo wąskiego).
		const widoczne = linie
			.filter((el) => el.offsetWidth > 0)
			.map((el) => ({ el, styl: getComputedStyle(el) }))
			.map(({ el, styl }) => ({
				styl,
				przechyl: naRadiany(styl.getPropertyValue("--przechyl")),
				planetoidy: el.classList.contains("pas"),
				luk: el.classList.contains("luk"),
				x: el.offsetLeft,
				y: el.offsetTop,
				rx: el.offsetWidth / 2,
				ry: el.offsetHeight / 2,
				glebiaOd: Number.parseFloat(styl.getPropertyValue("--glebia-od")),
				glebiaDo: Number.parseFloat(styl.getPropertyValue("--glebia-do")),
				skala: Number(styl.getPropertyValue("--skala-daleka")),
				jasnosc: Number(styl.getPropertyValue("--jasnosc-daleka")),
			}));
		const orbity = widoczne.filter((o) => !o.planetoidy);
		const wlasne = uklad.dataset.orbity === "wlasne";
		return widoczne.map((o, i) => {
			if (o.planetoidy)
				return {
					...o,
					dx: PAS.rozrzut * o.rx,
					dy: PAS.rozrzut * o.ry,
					kamyki: kamykiOrbity(PAS.ile, 0, PAS),
				};
			const wyglady = o.luk
				? LUKI
				: wlasne
					? WYGLAD_WLASNYCH
					: WYGLAD_WSPOLNYCH;
			const wyglad = wyglady[orbity.indexOf(o) % wyglady.length];
			const rozrzut = o.luk
				? ROZRZUT_LUKOW
				: wlasne
					? ROZRZUT_WLASNYCH
					: rozrzutKamykow(orbity);
			const ile = Math.round(obwodElipsy(o.rx, o.ry) / wyglad.coIle);
			return {
				...o,
				dx: wyglad.rozrzut * rozrzut,
				dy: wyglad.rozrzut * rozrzut,
				kamyki: (o.luk ? kamykiLuku : kamykiOrbity)(ile, i + 1, wyglad),
			};
		});
	}

	const katPasa = (/** @type {{ styl: CSSStyleDeclaration }} */ { styl }) =>
		styl.getPropertyValue("--obrot");
	const katy = () => pasy.map(katPasa).join();

	function rysuj() {
		narysowaneKaty = katy();
		odswiez = false;
		pedzel.clearRect(0, 0, plotno.width, plotno.height);
		// Zaokrąglone do pikseli ekranu, żeby brzegi były ostre także przy powiększeniu 125%.
		const kwadrat = (
			/** @type {number} */ x,
			/** @type {number} */ y,
			/** @type {number} */ bok,
		) =>
			pedzel.fillRect(
				Math.round(x * gestosc),
				Math.round(y * gestosc),
				Math.round(bok * gestosc),
				Math.round(bok * gestosc),
			);
		const szer = plotno.width / gestosc;
		const wys = plotno.height / gestosc;
		for (const pas of pasy) {
			const obrot = naRadiany(katPasa(pas));
			const kolory = KOLORY_KAMYKOW.map((k) => pas.styl.getPropertyValue(k));
			const cien = pas.styl.getPropertyValue("--kamyk-cien");
			// Orbita wyróżnionej planety świeci pełnym kolorem także daleko.
			const swieci = pas.styl.getPropertyValue("--blask").trim() === "100%";
			for (const kamyk of pas.kamyki) {
				const miejsce = miejsceKamyka(kamyk, pas, obrot);
				const x = pas.x + miejsce.x;
				const y = pas.y + miejsce.y;
				const glebia = blisko(miejsce.y, pas.glebiaOd, pas.glebiaDo);
				const bok = bokKamyka(kamyk.wielkosc, zGlebia(pas.skala, glebia));
				// Większość łuku na telefonie leży za ekranem.
				const zasieg = bok + KAMYK.cien;
				if (x > szer || y > wys || x < -zasieg || y < -zasieg) continue;
				pedzel.globalAlpha = swieci
					? 1
					: zGlebia(
							pas.jasnosc,
							Math.round(glebia * STOPNIE_JASNOSCI) / STOPNIE_JASNOSCI,
						);
				if (kamyk.wielkosc === KAMYK.boki.length - 1) {
					pedzel.fillStyle = cien;
					kwadrat(x + KAMYK.cien, y + KAMYK.cien, bok);
				}
				pedzel.fillStyle = kolory[kamyk.wielkosc];
				kwadrat(x, y, bok);
			}
		}
		pedzel.globalAlpha = 1;
	}

	function klatka() {
		klatkaCzeka = false;
		if (odswiez || katy() !== narysowaneKaty) rysuj();
		// Czy coś się rusza, decyduje CSS (szerokość okna, ograniczone animacje): w szerokim
		// oknie animacje ma układ, w wąskim każdy łuk.
		if ([stylUkladu, ...pasy.map((p) => p.styl)].some(maAnimacje))
			zaplanujKlatke();
	}

	function zaplanujKlatke() {
		if (klatkaCzeka) return;
		klatkaCzeka = true;
		requestAnimationFrame(klatka);
	}

	function odNowa() {
		gestosc = window.devicePixelRatio;
		plotno.width = Math.round(plotno.clientWidth * gestosc);
		plotno.height = Math.round(plotno.clientHeight * gestosc);
		pasy = zmierzPasy();
		rysuj();
		zaplanujKlatke();
	}

	function pilnujGestosci() {
		matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`).addEventListener(
			"change",
			() => {
				odNowa();
				pilnujGestosci();
			},
			{ once: true },
		);
	}

	// Pierwsze wywołanie przychodzi od razu, więc rysuje też na starcie.
	const rozmiar = new ResizeObserver(odNowa);
	for (const el of [plotno, ...linie]) rozmiar.observe(el);
	pilnujGestosci();
	matchMedia("(prefers-reduced-motion: reduce)").addEventListener(
		"change",
		odNowa,
	);
	return () => {
		odswiez = true;
		zaplanujKlatke();
	};
}
