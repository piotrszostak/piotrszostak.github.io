// Wspólne typy dla skryptów strony; w plikach JS używane przez JSDoc: /** @type {import("../typy").Projekt} */

/** Jeden wpis wspólnej listy projektów (pola jak w makiecie). */
export interface Projekt {
	name: string;
	lang: string;
	desc: string;
	tags: string;
	url: string;
}
