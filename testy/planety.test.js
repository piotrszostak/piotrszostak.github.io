import assert from "node:assert/strict";
import { test } from "node:test";
import {
	bezLustra,
	najwyzszaSymetria,
	obroc,
	symetria,
	zLustrem,
} from "../narzedzia/planety/obrot.mjs";

const N = 24;
const KLATKI = 32;
const BOK = 64;

// Sztuczne zdjęcie: drobne plamy w losowych miejscach, ale zawsze tych samych (stałe ziarno).
// Muszą być drobne: kilka dużych potrafi przypadkiem ułożyć się podobnie po obu stronach.
let ziarno = 7;
const losowa = () => {
	ziarno = (ziarno * 48271) % 2147483647;
	return ziarno / 2147483647;
};
const PLAMY = Array.from({ length: 200 }, (_, i) => [
	2 * losowa() - 1,
	2 * losowa() - 1,
	i % 2 ? 1 : -1,
]);
const zdjecie = Float32Array.from({ length: BOK * BOK }, (_, i) => {
	const x = (2 * ((i % BOK) + 0.5)) / BOK - 1;
	const y = (2 * (Math.floor(i / BOK) + 0.5)) / BOK - 1;
	return PLAMY.reduce(
		(s, [px, py, v]) =>
			s + 0.4 * v * Math.exp(-((x - px) ** 2 + (y - py) ** 2) / 0.01),
		0.5,
	);
});

/**
 * @param {(x: number, y: number, z: number) => number} powierzchnia
 * @param {number} k
 */
const klatka = (powierzchnia, k) =>
	obroc(powierzchnia, N, (2 * Math.PI * k) / KLATKI);
/** @param {(x: number, y: number, z: number) => number} powierzchnia */
const pasek = (powierzchnia) =>
	Array.from({ length: KLATKI }, (_, k) => klatka(powierzchnia, k));

test("tył z lustra daje symetryczną klatkę po ćwierci obrotu", () => {
	const klatki = pasek(zLustrem(zdjecie));
	assert.ok(symetria(klatki[KLATKI / 4], N) > 0.999);
	assert.ok(najwyzszaSymetria(klatki, N).ile > 0.999);
});

test("tył bez lustra nie daje symetrycznej klatki, przy żadnym kącie obrotu", () => {
	for (const tyl of [0, 90, 165, 225]) {
		const { ile, nr } = najwyzszaSymetria(pasek(bezLustra(zdjecie, tyl)), N);
		assert.ok(ile < 0.8, `tyl ${tyl}, klatka ${nr}: ${ile}`);
	}
});

test("pełny obrót wraca do pierwszej klatki", () => {
	const powierzchnia = bezLustra(zdjecie, 165);
	const pierwsza = klatka(powierzchnia, 0);
	klatka(powierzchnia, KLATKI).forEach((v, i) => {
		assert.ok(Math.abs(v - pierwsza[i]) < 1e-6, `piksel ${i}`);
	});
});

test("przód bez lustra jest taki jak z lustrem, poza samym brzegiem tarczy", () => {
	const [nowa, dawna] = [bezLustra(zdjecie, 165), zLustrem(zdjecie)];
	for (const [x, y] of [
		[0, 0],
		[0.6, -0.6],
		[-0.9, 0.1],
	]) {
		const z = Math.sqrt(1 - x * x - y * y);
		assert.equal(nowa(x, y, z), dawna(x, y, z));
	}
});

test("powierzchnia bez lustra nie ma skoku na szwie ani na biegunach", () => {
	const powierzchnia = bezLustra(zdjecie, 165);
	// Obchód kuli przez oba bieguny i w poprzek szwu, co 0,25 stopnia
	for (const fi of [0, 1, 2]) {
		let poprzednia = powierzchnia(0, 0, 1);
		for (let k = 1; k <= 1440; k++) {
			const kat = (k * Math.PI) / 720;
			const v = powierzchnia(
				Math.sin(kat) * Math.cos(fi * (Math.PI / 4)),
				Math.sin(kat) * Math.sin(fi * (Math.PI / 4)),
				Math.cos(kat),
			);
			assert.ok(Math.abs(v - poprzednia) < 0.1, `kierunek ${fi}, krok ${k}`);
			poprzednia = v;
		}
	}
});
