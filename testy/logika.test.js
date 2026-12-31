import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import {
	inicjaly,
	projektyDoWidoku,
	sprawdzDane,
	wybierzJezyk,
	wybierzMotyw,
} from "../strona/logika.js";

/** Stały przykład danych – tak wygląda `strona/dane.json`. */
function przyklad() {
	return {
		imie: "Ala Kowalska",
		logo: "AlaWorks",
		rola: { pl: "programistka", en: "developer" },
		oMnie: { pl: "Piszę strony.", en: "I build websites." },
		kontakt: {
			email: "ala@example.com",
			github: "https://github.com/ala",
			linkedin: "https://www.linkedin.com/in/ala",
		},
		projekty: [
			{
				name: "Zegar",
				lang: "JavaScript",
				desc: { pl: "Zegar w terminalu.", en: "A terminal clock." },
				tags: ["cli", "czas"],
				url: "https://github.com/ala/zegar",
				app: "https://ala.github.io/zegar/",
			},
			{
				name: "Notatki",
				lang: "Rust",
				desc: { pl: "Notatnik offline.", en: "Offline notebook." },
				tags: [],
			},
		],
	};
}

test("inicjały: pierwsze litery słów, wielkie", () => {
	assert.equal(inicjaly("Piotr Szostak"), "PS");
	assert.equal(inicjaly("Ala"), "A");
	assert.equal(inicjaly("łukasz Żak"), "ŁŻ");
});

test("inicjały: nadmiarowe spacje bez wpływu, pusty napis daje pusty", () => {
	assert.equal(inicjaly("  Piotr   Szostak "), "PS");
	assert.equal(inicjaly(""), "");
	assert.equal(inicjaly("   "), "");
});

test("zapamiętana wersja wygrywa z ustawieniem systemu", () => {
	assert.equal(wybierzMotyw("jasna", true), "jasna");
	assert.equal(wybierzMotyw("ciemna", false), "ciemna");
});

test("bez zapamiętanej wersji: jak system, śmieci w pamięci jak brak", () => {
	assert.equal(wybierzMotyw(null, true), "ciemna");
	assert.equal(wybierzMotyw(null, false), "jasna");
	assert.equal(wybierzMotyw("dark", true), "ciemna");
	assert.equal(wybierzMotyw("", false), "jasna");
});

test("zapamiętany język wygrywa z przeglądarką", () => {
	assert.equal(wybierzJezyk("en", ["pl-PL"]), "en");
	assert.equal(wybierzJezyk("pl", ["de-DE"]), "pl");
});

test("bez zapamiętanego: polska przeglądarka daje PL", () => {
	assert.equal(wybierzJezyk(null, ["pl-PL", "en-US"]), "pl");
	assert.equal(wybierzJezyk(null, ["pl"]), "pl");
});

test("bez zapamiętanego: każdy inny język przeglądarki daje EN", () => {
	assert.equal(wybierzJezyk(null, ["de-DE", "pl-PL"]), "en");
	assert.equal(wybierzJezyk(null, ["en-GB"]), "en");
});

test("brak języków przeglądarki i śmieci w pamięci dają EN", () => {
	assert.equal(wybierzJezyk(null, []), "en");
	assert.equal(wybierzJezyk("fr", []), "en");
});

test("poprawne dane przechodzą sprawdzenie bez zmian", () => {
	const dane = przyklad();
	assert.deepEqual(sprawdzDane(dane), przyklad());
});

test("brak tłumaczenia jest błędem ze wskazaniem miejsca", () => {
	const dane = przyklad();
	// @ts-expect-error – celowo psujemy dane
	delete dane.projekty[1].desc.en;
	assert.throws(() => sprawdzDane(dane), /projekty\[1\]\.desc\.en/);
});

test("brak listy projektów albo zły typ pola jest błędem", () => {
	const bezListy = /** @type {any} */ (przyklad());
	delete bezListy.projekty;
	assert.throws(() => sprawdzDane(bezListy), /projekty/);
	const zleTagi = /** @type {any} */ (przyklad());
	zleTagi.projekty[0].tags = "cli · czas";
	assert.throws(() => sprawdzDane(zleTagi), /projekty\[0\]\.tags/);
	assert.throws(() => sprawdzDane(null), /dane/);
});

test("projekty w wybranym języku, z numerem i tagami", () => {
	const [zegar, notatki] = projektyDoWidoku(przyklad().projekty, "en");
	assert.equal(zegar.num, "01");
	assert.equal(zegar.name, "Zegar");
	assert.equal(zegar.desc, "A terminal clock.");
	assert.equal(zegar.lang, "JavaScript");
	assert.equal(zegar.tags, "cli · czas");
	assert.equal(zegar.url, "https://github.com/ala/zegar");
	assert.equal(notatki.num, "02");
	assert.equal(
		projektyDoWidoku(przyklad().projekty, "pl")[1].desc,
		"Notatnik offline.",
	);
});

test("projekt bez linku dostaje url null, bez tagów – pusty napis", () => {
	const notatki = projektyDoWidoku(przyklad().projekty, "pl")[1];
	assert.equal(notatki.url, null);
	assert.equal(notatki.tags, "");
});

test("pusta lista daje pustą listę, numery od 10 bez dopełnienia", () => {
	assert.deepEqual(projektyDoWidoku([], "pl"), []);
	const jedenascie = Array.from({ length: 11 }, () => przyklad().projekty[0]);
	assert.equal(projektyDoWidoku(jedenascie, "pl")[10].num, "11");
});

test("24 pierwsze projekty mają różne planety, 25. zaczyna od nowa", () => {
	const lista = Array.from({ length: 25 }, () => przyklad().projekty[0]);
	const planety = projektyDoWidoku(lista, "pl").map((p) => p.planeta);
	assert.equal(new Set(planety.slice(0, 24)).size, 24);
	assert.equal(planety[0], "grafiki/planety/mars-kanaly-1.png");
	assert.equal(planety[23], "grafiki/planety/enceladus.png");
	assert.equal(planety[24], planety[0]);
});

test("każda planeta ma plik z grafiką", () => {
	const lista = Array.from({ length: 24 }, () => przyklad().projekty[0]);
	for (const { planeta } of projektyDoWidoku(lista, "pl"))
		assert.ok(
			existsSync(new URL(`../strona/${planeta}`, import.meta.url)),
			planeta,
		);
});

test("projekt z app oddaje adres działającej strony, bez app – null", () => {
	const [zegar, notatki] = projektyDoWidoku(przyklad().projekty, "pl");
	assert.equal(zegar.app, "https://ala.github.io/zegar/");
	assert.equal(notatki.app, null);
});

test("app złego typu jest błędem ze wskazaniem miejsca", () => {
	const dane = /** @type {any} */ (przyklad());
	dane.projekty[1].app = 5;
	assert.throws(() => sprawdzDane(dane), /projekty\[1\]\.app/);
});

test("stare dane bez pola app dalej się wczytują", () => {
	const dane = przyklad();
	for (const p of dane.projekty) delete p.app;
	const projekty = projektyDoWidoku(sprawdzDane(dane).projekty, "pl");
	assert.deepEqual(
		projekty.map((p) => p.app),
		[null, null],
	);
});

test("w dane.json działającą stronę mają mindme, przepisy i wycisk", () => {
	const plik = new URL("../strona/dane.json", import.meta.url);
	const { projekty } = sprawdzDane(JSON.parse(readFileSync(plik, "utf8")));
	assert.deepEqual(
		Object.fromEntries(
			projekty.filter((p) => p.app).map((p) => [p.name, p.app]),
		),
		{
			mindme: "https://piotrszostak.github.io/mindme/",
			przepisy: "https://piotrszostak.github.io/przepisy/",
			wycisk: "https://piotrszostak.github.io/wycisk/",
		},
	);
});
