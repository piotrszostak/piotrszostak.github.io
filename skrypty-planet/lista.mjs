// Oryginały planet i ich kadry, wspólne dla przerob.mjs (wersja jasna) i piksele.mjs (kosmiczna).
// kadr: środek tarczy x, y i jej średnica jako część szerokości obrazu
// Tylko dla piksele.mjs: kadrObrotu to węższy kadr, gdy przy brzegu tarczy jest cień, ramka albo tło,
// które przy obrocie dawałyby wędrującą smugę; obroc to kąt w stopniach, o który przekręca zdjęcie;
// tyl: tylna półkula to nie lustrzane odbicie przedniej, tylko to samo zdjęcie przekręcone o tyle stopni
// (dla planet z wyraźnym wzorem, na których widać oś symetrii). Kąt wybrany z oglądu klatek co 15°;
// kadrTylu: tył z innego kawałka zdjęcia, gdy jego środek ma tak wyraźny wzór, że wracałby co pół obrotu;
// os: stały przechył osi obrotu w stopniach, dodatni wychyla górny biegun w prawo. Od 8 do 30, a planety
// sąsiednie w kolejności ze strony (PLANETY w strona/logika.js) są przechylone w przeciwne strony.
export const PLANETY = [
	{ nr: 25, nazwa: "jowisz-1880", kadr: [0.5, 0.48, 0.45], tlo: "white", os: 9 },
	{ nr: 26, nazwa: "mars-1877-trouvelot", kadr: [0.49, 0.455, 0.4], tlo: "white", os: -19 },
	{ nr: 27, nazwa: "mars-1877-green", kadr: [0.49, 0.27, 0.68], tlo: "white", kadrObrotu: [0.49, 0.27, 0.61], os: -25 },
	{ nr: 28, nazwa: "mars-kanaly-1", kadr: [0.5, 0.5, 0.93], tlo: "white", tyl: 225, os: 14 },
	{ nr: 29, nazwa: "mars-kanaly-2", kadr: [0.5, 0.5, 0.93], tlo: "white", os: -23 },
	{ nr: 30, nazwa: "ksiezyc-1647", kadr: [0.5, 0.5, 0.83], tlo: "white", kadrObrotu: [0.5, 0.5, 0.73], os: -11 },
	{ nr: 31, nazwa: "ksiezyc-1645", kadr: [0.5, 0.5, 0.83], tlo: "white", kadrObrotu: [0.5, 0.5, 0.73], os: 26 },
	{ nr: 32, nazwa: "wnetrze-ziemi", kadr: [0.5, 0.5, 0.62], tlo: "white", kadrObrotu: [0.5, 0.5, 0.55], tyl: 90, kadrTylu: [0.386, 0.377, 0.243], os: 18 },
	{ nr: 35, nazwa: "merkury", kadr: [0.5, 0.5, 0.9], tlo: "black", tyl: 120, os: -12 },
	{ nr: 36, nazwa: "wenus", kadr: [0.5, 0.5, 0.9], tlo: "black", os: 20 },
	{ nr: 37, nazwa: "ziemia", kadr: [0.5, 0.5, 0.9], tlo: "black", os: -24 },
	{ nr: 38, nazwa: "mars", kadr: [0.5, 0.5, 0.96], tlo: "black", os: 25 },
	{ nr: 39, nazwa: "jowisz-zorza", kadr: [0.5, 0.5, 0.88], tlo: "black", kadrObrotu: [0.5, 0.5, 0.78], os: -26 },
	{ nr: 43, nazwa: "pluton", kadr: [0.5, 0.48, 0.85], tlo: "black", tyl: 30, os: 28 },
	{ nr: 45, nazwa: "uran-sierp", kadr: [0.55, 0.45, 0.95], tlo: "black", obroc: 90, os: -29 },
	{ nr: 46, nazwa: "io", kadr: [0.5, 0.5, 0.87], tlo: "black", os: 10 },
	{ nr: 47, nazwa: "europa", kadr: [0.5, 0.5, 0.47], tlo: "black", kadrObrotu: [0.49, 0.5, 0.41], os: -15 },
	{ nr: 48, nazwa: "ganimedes", kadr: [0.5, 0.5, 0.88], tlo: "black", os: 13 },
	{ nr: 49, nazwa: "kallisto", kadr: [0.5, 0.5, 0.94], tlo: "black", os: -17 },
	{ nr: 50, nazwa: "mimas", kadr: [0.48, 0.5, 0.87], tlo: "black", os: 22 },
	{ nr: 51, nazwa: "enceladus", kadr: [0.5, 0.5, 0.94], tlo: "black", kadrObrotu: [0.41, 0.5, 0.75], os: -16 },
	{ nr: 52, nazwa: "japet", kadr: [0.52, 0.5, 0.88], tlo: "black", os: 21 },
	{ nr: 53, nazwa: "tytan", kadr: [0.5, 0.5, 0.97], tlo: "black", os: -27 },
	{ nr: 54, nazwa: "tryton", kadr: [0.5, 0.5, 1], tlo: "black", kadrObrotu: [0.45, 0.65, 0.64], os: 30 },
];
