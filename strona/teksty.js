// Napisy interfejsu w obu językach. Treść o autorze i projektach leży w `dane.json`.

/** @type {Record<import("../typy").Jezyk, Record<string, string>>} */
export const TEKSTY = {
	pl: {
		skip: "Przejdź do projektów",
		menu: "Menu",
		jezyk: "Język",
		projekty: "PROJEKTY",
		kontakt: "KONTAKT",
		ciemna: "Ciemna wersja",
		kosmos: "✦ WERSJA KOSMICZNA",
		wkrotce: "Wersja kosmiczna już wkrótce",
		zobacz: "ZOBACZ PROJEKTY",
		napisz: "Napisz do mnie",
		otworz: "OTWÓRZ",
		otworzNazwa: "Otwórz",
		pusto: "Projekty wkrótce",
		blad: "Nie udało się wczytać projektów.",
		tytul: "portfolio",
	},
	en: {
		skip: "Skip to projects",
		menu: "Menu",
		jezyk: "Language",
		projekty: "PROJECTS",
		kontakt: "CONTACT",
		ciemna: "Dark version",
		kosmos: "✦ SPACE VERSION",
		wkrotce: "Space version coming soon",
		zobacz: "SEE PROJECTS",
		napisz: "Get in touch",
		otworz: "OPEN",
		otworzNazwa: "Open",
		pusto: "Projects coming soon",
		blad: "Could not load the projects.",
		tytul: "portfolio",
	},
};
