import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, before, test } from "node:test";
import { uruchomPrzegladarke, uruchomSerwer } from "./przegladarka.js";

const KOMPUTER = { width: 1280, height: 800 };
const TELEFON = { width: 390, height: 844 };
const LIMIT = { timeout: 30_000 };

/** @type {string[]} */
const nazwyProjektow = JSON.parse(
	readFileSync(new URL("../strona/dane.json", import.meta.url), "utf8"),
).projekty.map((/** @type {{ name: string }} */ p) => p.name);

/** @type {import("puppeteer-core").Browser} */
let przegladarka;
/** @type {import("node:http").Server} */
let serwer;
let adres = "";

before(async () => {
	przegladarka = await uruchomPrzegladarke();
	serwer = await uruchomSerwer();
	const gniazdo = serwer.address();
	assert.ok(gniazdo && typeof gniazdo === "object");
	adres = `http://127.0.0.1:${gniazdo.port}`;
}, LIMIT);

after(async () => {
	await przegladarka?.close();
	serwer?.closeAllConnections();
	serwer?.close();
}, LIMIT);

/**
 * Otwiera adres w osobnym kontekście, a na końcu sprawdza, że strona nie zgłosiła błędów.
 * @param {string} sciezka
 * @param {{ width: number, height: number }} rozmiar
 * @param {(strona: import("puppeteer-core").Page) => Promise<void>} sprawdz
 */
async function naStronie(sciezka, rozmiar, sprawdz) {
	const kontekst = await przegladarka.createBrowserContext();
	try {
		const strona = await kontekst.newPage();
		strona.setDefaultTimeout(8_000);
		/** @type {string[]} */
		const bledy = [];
		strona.on("pageerror", (blad) => bledy.push(String(blad)));
		strona.on("console", (wpis) => {
			if (wpis.type() === "error") bledy.push(wpis.text());
		});
		await strona.goto(adres + sciezka);
		// Dopiero po goto: LibreWolf odmawia zmiany rozmiaru na stronie startowej.
		await strona.setViewport(rozmiar);
		await strona.waitForFunction(
			(szerokosc, wysokosc) =>
				innerWidth === szerokosc && innerHeight === wysokosc,
			{},
			rozmiar.width,
			rozmiar.height,
		);
		await czekajNaDane(strona);
		await sprawdz(strona);
		assert.deepEqual(bledy, [], "strona zgłosiła błędy");
	} finally {
		await kontekst.close();
	}
}

/** @param {import("puppeteer-core").Page} strona */
function czekajNaDane(strona) {
	return strona.waitForSelector("html:not(.czeka)");
}

/**
 * @param {import("puppeteer-core").Page} strona
 * @param {string} selektor
 */
async function przejdz(strona, selektor) {
	await Promise.all([strona.waitForNavigation(), strona.click(selektor)]);
	await czekajNaDane(strona);
}

/**
 * @param {import("puppeteer-core").Page} strona
 * @param {string} selektor
 */
function teksty(strona, selektor) {
	return strona.$$eval(selektor, (elementy) =>
		elementy.map((el) => el.textContent),
	);
}

/**
 * Środek planety w chwili, gdy nic jej nie zasłania (planety mijają się w ruchu).
 * @param {import("puppeteer-core").Page} strona
 * @param {number} numer
 */
async function srodekPlanety(strona, numer) {
	const uchwyt = await strona.waitForFunction(
		(i) => {
			const planeta = document.querySelectorAll("#planety .planeta")[i];
			// Przewija tylko, gdy trzeba: przypięty pasek zasłania górę okna.
			if (document.documentElement.scrollHeight > innerHeight)
				planeta.scrollIntoView({ block: "center", behavior: "instant" });
			const pole = planeta.getBoundingClientRect();
			const x = pole.x + pole.width / 2;
			const y = pole.y + pole.height / 2;
			const naWierzchu = document.elementFromPoint(x, y);
			return naWierzchu?.closest(".planeta") === planeta && { x, y };
		},
		{},
		numer,
	);
	return /** @type {{ x: number, y: number }} */ (await uchwyt.jsonValue());
}

test(
	"wersja czytelna: lista zgodna z danymi, zmieniony język zostaje po przeładowaniu",
	LIMIT,
	() =>
		naStronie("/", KOMPUTER, async (strona) => {
			assert.deepEqual(await teksty(strona, ".proj .nazwa"), nazwyProjektow);

			const stan = () =>
				strona.evaluate(() => ({
					jezyk: document.documentElement.lang,
					napis: document.querySelector('[data-t="lec"]')?.textContent,
				}));
			const przed = await stan();
			await strona.click("#jezyk");
			const po = await stan();
			assert.deepEqual([przed.jezyk, po.jezyk].sort(), ["en", "pl"]);
			assert.notEqual(po.napis, przed.napis);

			await strona.reload();
			await czekajNaDane(strona);
			assert.deepEqual(await stan(), po);
		}),
);

test(
	"przycisk LEĆ W KOSMOS prowadzi do planet, a ikona kartki z powrotem",
	LIMIT,
	() =>
		naStronie("/", KOMPUTER, async (strona) => {
			await przejdz(strona, ".strz-gwiazda");
			assert.equal(strona.url(), `${adres}/kosmos/`);
			assert.equal(
				(await strona.$$("#planety .planeta")).length,
				nazwyProjektow.length,
			);

			await przejdz(strona, "a.jasna");
			assert.equal(strona.url(), `${adres}/`);
			assert.equal((await strona.$$(".proj")).length, nazwyProjektow.length);
		}),
);

test("kosmos: klik w planetę otwiera kartę jej projektu, Escape zamyka", {
	timeout: 60_000,
}, async (t) => {
	for (const rozmiar of [KOMPUTER, TELEFON]) {
		await t.test(`${rozmiar.width}×${rozmiar.height}`, LIMIT, () =>
			naStronie("/kosmos/", rozmiar, async (strona) => {
				for (const [i, nazwa] of nazwyProjektow.entries()) {
					const { x, y } = await srodekPlanety(strona, i);
					await strona.mouse.click(x, y);
					await strona.waitForSelector("#karta[open]", { visible: true });
					const tytuly = await strona.$$eval("#karta h2", (naglowki) =>
						naglowki
							.filter((el) => el.checkVisibility())
							.map((el) => el.textContent),
					);
					assert.deepEqual(tytuly, [nazwa]);
					await strona.keyboard.press("Escape");
					await strona.waitForSelector("#karta:not([open])", { hidden: true });
				}
			}),
		);
	}
});

test("kosmos: wyróżniona jest tylko planeta, która jest pod myszą", LIMIT, () =>
	naStronie("/kosmos/", KOMPUTER, async (strona) => {
		const { x, y } = await srodekPlanety(strona, 0);
		await strona.mouse.move(x, y);
		await strona.waitForFunction(() =>
			document
				.querySelector("#planety .planeta")
				?.classList.contains("pod-mysza"),
		);
		await strona.mouse.move(5, 400);
		await strona.waitForFunction(
			() => document.querySelector(".pod-mysza") === null,
		);

		// Pilnuje błędu: po zjechaniu myszy zostawał jej stary punkt i podświetlała się
		// planeta, która akurat przez niego przelatywała.
		for (const [i, nazwa] of nazwyProjektow.entries()) {
			const wynik = await strona.evaluate(async (numer) => {
				const planety = document.querySelector("#planety");
				const planeta = document.querySelectorAll("#planety .planeta")[numer];
				const pole = planeta.getBoundingClientRect();
				const srodek = {
					bubbles: true,
					pointerType: "mouse",
					clientX: pole.x + pole.width / 2,
					clientY: pole.y + pole.height / 2,
					relatedTarget: document.body,
				};
				const wyroznione = () => document.querySelectorAll(".pod-mysza").length;
				planeta.dispatchEvent(new PointerEvent("pointerover", srodek));
				const naPlanecie = wyroznione();
				planeta.dispatchEvent(new PointerEvent("pointerout", srodek));
				document.body.dispatchEvent(
					new PointerEvent("pointermove", {
						bubbles: true,
						pointerType: "mouse",
						clientX: 5,
						clientY: 400,
					}),
				);
				planety?.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
				// Stała pauza, bo czeka na coś, co ma się nie zdarzyć.
				await new Promise((gotowe) => setTimeout(gotowe, 250));
				const poZjechaniu = wyroznione();
				planeta.dispatchEvent(
					new PointerEvent("pointerout", { ...srodek, relatedTarget: null }),
				);
				return { naPlanecie, poZjechaniu };
			}, i);
			assert.deepEqual(wynik, { naPlanecie: 1, poZjechaniu: 0 }, nazwa);
		}
	}),
);

test("układ: telefon bez przewijania w bok i z działającym menu, kosmos mieści się na komputerze", {
	timeout: 60_000,
}, async (t) => {
	for (const [sciezka, przycisk] of [
		["/", "#inicjaly"],
		["/kosmos/", "#autor"],
	]) {
		await t.test(`telefon ${sciezka}`, LIMIT, () =>
			naStronie(sciezka, TELEFON, async (strona) => {
				const { tresc, okno } = await strona.evaluate(() => ({
					tresc: document.documentElement.scrollWidth,
					okno: innerWidth,
				}));
				assert.ok(tresc <= okno, `treść ${tresc} px, okno ${okno} px`);

				await strona.click(przycisk);
				await strona.waitForSelector(`${przycisk}[aria-expanded="true"]`);
				await strona.waitForSelector("#menu-lista", { visible: true });
				await strona.keyboard.press("Escape");
				await strona.waitForSelector(`${przycisk}[aria-expanded="false"]`);
				await strona.waitForSelector("#menu-lista", { hidden: true });
			}),
		);
	}
	await t.test("komputer /kosmos/", LIMIT, () =>
		naStronie("/kosmos/", KOMPUTER, async (strona) => {
			const { tresc, okno } = await strona.evaluate(() => ({
				tresc: document.documentElement.scrollHeight,
				okno: innerHeight,
			}));
			assert.ok(tresc <= okno, `treść ${tresc} px, okno ${okno} px`);
		}),
	);
});
