// Wspólne typy dla skryptów strony; w plikach JS używane przez JSDoc: /** @type {import("../typy").Projekt} */

export type Jezyk = "pl" | "en";

export type Motyw = "jasna" | "ciemna";

/** Tekst w obu językach strony. */
export interface Tekst {
	pl: string;
	en: string;
}

/** Jeden wpis wspólnej listy projektów. Bez `url` strona nie pokazuje przycisku GITHUB, bez `app` – OTWÓRZ. */
export interface Projekt {
	name: string;
	lang: string;
	desc: Tekst;
	tags: string[];
	url?: string;
	/** Adres działającej aplikacji webowej. */
	app?: string;
}

/** Zawartość `strona/dane.json` – jedna dla obu wersji strony. */
export interface Dane {
	imie: string;
	logo: string;
	rola: Tekst;
	oMnie: Tekst;
	kontakt: { email: string; github: string; linkedin: string };
	projekty: Projekt[];
}

/** Projekt gotowy do pokazania w wybranym języku. */
export interface ProjektWidok {
	num: string;
	name: string;
	lang: string;
	desc: string;
	tags: string;
	url: string | null;
	app: string | null;
	planeta: string;
	/** Pikselowa grafika planety, adres względem `/kosmos/`. */
	piksele: string;
	/** Bok jednej klatki tej grafiki w pikselach rysunku. */
	bok: number;
	/** Kolor planety i jej karty w wersji kosmicznej. */
	kolor: string;
}

/**
 * Miejsce planety w układzie: numer orbity i tempa od 1 oraz kąt w stopniach, jak w CSS
 * (-90 to góra). Do kąta dochodzi wahanie: amplituda × sin(k × rytm + faza), też w stopniach.
 */
export interface Miejsce {
	orbita: number;
	tempo: number;
	kat: number;
	k: number;
	faza: number;
	amplituda: number;
}
