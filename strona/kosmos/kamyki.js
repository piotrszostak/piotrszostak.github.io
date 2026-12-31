// Orbity z pikselowych kamyków: wszystkie na jednym płótnie, bo setki osobnych elementów
// przesuwanych 15 razy na sekundę obciążałyby przeglądarkę.

import {
	KAMYK,
	kamykiOrbity,
	miejsceKamyka,
	obwodElipsy,
	PAS,
	rozrzutKamykow,
} from "../logika.js";

// W kolejności KAMYK.boki.
const KOLORY_KAMYKOW = ["--kamyk-maly", "--kamyk-sredni", "--kamyk-duzy"];

/**
 * Rysuje kamyki na orbitach i sam odświeża je przy krążeniu i zmianie rozmiaru.
 * @param {HTMLElement} uklad z animacją --obrot
 * @param {HTMLElement[]} linie niewidoczne elementy, z których CSS daje środek i osie orbit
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
	let narysowanyObrot = "";
	let petla = false;

	function zmierzPasy() {
		// CSS ukrywa orbity z drugiego układu (szerokiego albo wąskiego).
		const widoczne = linie
			.filter((el) => el.offsetWidth > 0)
			.map((el) => ({
				styl: getComputedStyle(el),
				planetoidy: el.classList.contains("pas"),
				x: el.offsetLeft,
				y: el.offsetTop,
				rx: el.offsetWidth / 2,
				ry: el.offsetHeight / 2,
			}));
		const rozrzut = rozrzutKamykow(widoczne.filter((o) => !o.planetoidy));
		return widoczne.map((o, i) => ({
			...o,
			dx: o.planetoidy ? PAS.rozrzut * o.rx : rozrzut,
			dy: o.planetoidy ? PAS.rozrzut * o.ry : rozrzut,
			predkosc: o.planetoidy ? PAS.predkosc : 1,
			kamyki: o.planetoidy
				? kamykiOrbity(PAS.ile, 0)
				: kamykiOrbity(
						Math.round(obwodElipsy(o.rx, o.ry) / KAMYK.coIle),
						i + 1,
					),
		}));
	}

	function rysuj() {
		narysowanyObrot = stylUkladu.getPropertyValue("--obrot");
		const obrot = (Number.parseFloat(narysowanyObrot) * Math.PI) / 180;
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
		for (const pas of pasy) {
			const kolory = KOLORY_KAMYKOW.map((k) => pas.styl.getPropertyValue(k));
			const cien = pas.styl.getPropertyValue("--kamyk-cien");
			for (const kamyk of pas.kamyki) {
				const miejsce = miejsceKamyka(kamyk, pas, pas.predkosc * obrot);
				const x = pas.x + miejsce.x;
				const y = pas.y + miejsce.y;
				const bok = KAMYK.boki[kamyk.wielkosc];
				if (kamyk.wielkosc === KAMYK.boki.length - 1) {
					pedzel.fillStyle = cien;
					kwadrat(x + KAMYK.cien, y + KAMYK.cien, bok);
				}
				pedzel.fillStyle = kolory[kamyk.wielkosc];
				kwadrat(x, y, bok);
			}
		}
	}

	function klatka() {
		// Czy planety krążą, decyduje CSS (szerokość okna, ograniczone animacje).
		petla = stylUkladu.animationName !== "none";
		if (!petla) return;
		if (stylUkladu.getPropertyValue("--obrot") !== narysowanyObrot) rysuj();
		requestAnimationFrame(klatka);
	}

	function odNowa() {
		gestosc = window.devicePixelRatio;
		plotno.width = Math.round(plotno.clientWidth * gestosc);
		plotno.height = Math.round(plotno.clientHeight * gestosc);
		pasy = zmierzPasy();
		rysuj();
		if (!petla) klatka();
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
	return () => requestAnimationFrame(rysuj);
}
