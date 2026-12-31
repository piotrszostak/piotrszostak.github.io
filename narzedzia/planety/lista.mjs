// Oryginały planet i ich kadry, wspólne dla przerob.mjs (wersja jasna) i piksele.mjs (kosmiczna).
// kadr: środek tarczy x, y i jej średnica jako część szerokości obrazu
// Tylko dla piksele.mjs: kadrObrotu to węższy kadr, gdy przy brzegu tarczy jest cień, ramka albo tło,
// które przy obrocie dawałyby wędrującą smugę; obroc to kąt w stopniach, o który przekręca zdjęcie;
// tyl: tylna półkula to nie lustrzane odbicie przedniej, tylko to samo zdjęcie przekręcone o tyle stopni
// (dla planet z wyraźnym wzorem, na których widać oś symetrii). Kąt wybrany z oglądu klatek co 15°.
export const PLANETY = [
	{ nr: 25, nazwa: "jowisz-1880", kadr: [0.5, 0.48, 0.45], tlo: "white" },
	{ nr: 26, nazwa: "mars-1877-trouvelot", kadr: [0.49, 0.455, 0.4], tlo: "white" },
	{ nr: 27, nazwa: "mars-1877-green", kadr: [0.49, 0.27, 0.68], tlo: "white", kadrObrotu: [0.49, 0.27, 0.61] },
	{ nr: 28, nazwa: "mars-kanaly-1", kadr: [0.5, 0.5, 0.93], tlo: "white", tyl: 225 },
	{ nr: 29, nazwa: "mars-kanaly-2", kadr: [0.5, 0.5, 0.93], tlo: "white" },
	{ nr: 30, nazwa: "ksiezyc-1647", kadr: [0.5, 0.5, 0.83], tlo: "white", kadrObrotu: [0.5, 0.5, 0.73] },
	{ nr: 31, nazwa: "ksiezyc-1645", kadr: [0.5, 0.5, 0.83], tlo: "white", kadrObrotu: [0.5, 0.5, 0.73] },
	{ nr: 32, nazwa: "wnetrze-ziemi", kadr: [0.5, 0.5, 0.62], tlo: "white", kadrObrotu: [0.5, 0.5, 0.55], tyl: 165 },
	{ nr: 35, nazwa: "merkury", kadr: [0.5, 0.5, 0.9], tlo: "black" },
	{ nr: 36, nazwa: "wenus", kadr: [0.5, 0.5, 0.9], tlo: "black" },
	{ nr: 37, nazwa: "ziemia", kadr: [0.5, 0.5, 0.9], tlo: "black" },
	{ nr: 38, nazwa: "mars", kadr: [0.5, 0.5, 0.96], tlo: "black" },
	{ nr: 39, nazwa: "jowisz-zorza", kadr: [0.5, 0.5, 0.88], tlo: "black", kadrObrotu: [0.5, 0.5, 0.78] },
	{ nr: 43, nazwa: "pluton", kadr: [0.5, 0.48, 0.85], tlo: "black" },
	{ nr: 45, nazwa: "uran-sierp", kadr: [0.55, 0.45, 0.95], tlo: "black", obroc: 90 },
	{ nr: 46, nazwa: "io", kadr: [0.5, 0.5, 0.87], tlo: "black" },
	{ nr: 47, nazwa: "europa", kadr: [0.5, 0.5, 0.47], tlo: "black", kadrObrotu: [0.49, 0.5, 0.41] },
	{ nr: 48, nazwa: "ganimedes", kadr: [0.5, 0.5, 0.88], tlo: "black" },
	{ nr: 49, nazwa: "kallisto", kadr: [0.5, 0.5, 0.94], tlo: "black" },
	{ nr: 50, nazwa: "mimas", kadr: [0.48, 0.5, 0.87], tlo: "black" },
	{ nr: 51, nazwa: "enceladus", kadr: [0.5, 0.5, 0.94], tlo: "black", kadrObrotu: [0.41, 0.5, 0.75] },
	{ nr: 52, nazwa: "japet", kadr: [0.52, 0.5, 0.88], tlo: "black" },
	{ nr: 53, nazwa: "tytan", kadr: [0.5, 0.5, 0.97], tlo: "black" },
	{ nr: 54, nazwa: "tryton", kadr: [0.5, 0.5, 1], tlo: "black", kadrObrotu: [0.45, 0.65, 0.64] },
];
