// Pochylona galaktyka spiralna z pikselowych gwiazd za orbitami, na własnym płótnie.

import { gwiazdyGalaktyki, miejsceKamyka } from "../logika.js";
import { maAnimacje, naRadiany } from "./kamyki.js";

// W kolejności Gwiazda.barwa i Gwiazda.jasnosc.
const BARWY = ["--pomarancz", "--roz", "--fiolet", "--blekit", "--bialy"];
const JASNOSCI = [0.28, 0.45, 0.7, 1];

/**
 * Rysuje gwiazdy i sam odświeża je przy obrocie i zmianie rozmiaru.
 * @param {HTMLElement} dysk niewidoczny element, z którego CSS daje środek, półosie, przechylenie i kąt obrotu
 * @param {HTMLCanvasElement} plotno
 */
export function pokazGalaktyke(dysk, plotno) {
	const pedzel = /** @type {CanvasRenderingContext2D} */ (
		plotno.getContext("2d")
	);
	const styl = getComputedStyle(dysk);
	const barwy = BARWY.map((b) => styl.getPropertyValue(b));
	const waskie = matchMedia("(width < 860px)");
	// Na telefonie widać wycinek galaktyki, więc ma więcej ramion, żeby zawsze któreś było w kadrze.
	const zbuduj = () =>
		waskie.matches ? gwiazdyGalaktyki(12000, 4) : gwiazdyGalaktyki(9000, 2);
	let gwiazdy = zbuduj();
	let gestosc = 1;
	let narysowanyKat = "";
	let klatkaCzeka = false;

	const kat = () => styl.getPropertyValue("--obrot");

	function rysuj() {
		narysowanyKat = kat();
		const obrot = naRadiany(narysowanyKat);
		// Gwiazda leży w dowolnej odległości od środka, więc całą półoś daje odchył.
		const miara = {
			rx: 0,
			ry: 0,
			dx: dysk.offsetWidth / 2,
			dy: dysk.offsetHeight / 2,
			przechyl: naRadiany(styl.getPropertyValue("--przechyl")),
		};
		const srodekX = dysk.offsetLeft - plotno.offsetLeft;
		const srodekY = dysk.offsetTop - plotno.offsetTop;
		const szer = plotno.width / gestosc;
		const wys = plotno.height / gestosc;
		pedzel.clearRect(0, 0, plotno.width, plotno.height);
		let barwa = -1;
		let jasnosc = -1;
		for (const gwiazda of gwiazdy) {
			const miejsce = miejsceKamyka(gwiazda, miara, obrot);
			const x = srodekX + miejsce.x;
			const y = srodekY + miejsce.y;
			const { bok } = gwiazda;
			if (x > szer || y > wys || x < -bok || y < -bok) continue;
			if (gwiazda.barwa !== barwa) {
				barwa = gwiazda.barwa;
				pedzel.fillStyle = barwy[barwa];
			}
			if (gwiazda.jasnosc !== jasnosc) {
				jasnosc = gwiazda.jasnosc;
				pedzel.globalAlpha = JASNOSCI[jasnosc];
			}
			pedzel.fillRect(
				Math.round(x * gestosc),
				Math.round(y * gestosc),
				Math.round(bok * gestosc),
				Math.round(bok * gestosc),
			);
		}
	}

	function klatka() {
		klatkaCzeka = false;
		if (kat() !== narysowanyKat) rysuj();
		if (maAnimacje(styl)) zaplanujKlatke();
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
	for (const el of [plotno, dysk]) rozmiar.observe(el);
	pilnujGestosci();
	matchMedia("(prefers-reduced-motion: reduce)").addEventListener(
		"change",
		odNowa,
	);
	waskie.addEventListener("change", () => {
		gwiazdy = zbuduj();
		odNowa();
	});
}
