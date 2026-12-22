// Napisy interfejsu w obu językach. Treść o autorze i projektach leży w `dane.json`.

/** @type {Record<import("../typy").Jezyk, Record<string, string>>} */
export const TEKSTY = {
	pl: {
		skip: "Przejdź do projektów",
		menu: "Menu",
		jezyk: "Język",
		projekty: "PROJEKTY",
		kontakt: "KONTAKT",
		jasna: "JASNA",
		ciemna: "CIEMNA",
		wersja: "Wersja jasna albo ciemna",
		kosmos: "✦ WERSJA KOSMICZNA",
		wkrotce: "Wersja kosmiczna już wkrótce",
		zobacz: "ZOBACZ PROJEKTY",
		napisz: "Napisz do mnie",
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
		jasna: "LIGHT",
		ciemna: "DARK",
		wersja: "Light or dark version",
		kosmos: "✦ SPACE VERSION",
		wkrotce: "Space version coming soon",
		zobacz: "SEE PROJECTS",
		napisz: "Get in touch",
		pusto: "Projects coming soon",
		blad: "Could not load the projects.",
		tytul: "portfolio",
	},
};
