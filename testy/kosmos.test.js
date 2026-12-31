import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { PLANETY } from "../strona/logika.js";

test("każda planeta i słońce mają pikselową grafikę wersji kosmicznej", () => {
	for (const nazwa of [...PLANETY, "slonce"])
		assert.ok(
			existsSync(
				new URL(`../strona/kosmos/grafiki/${nazwa}.png`, import.meta.url),
			),
			nazwa,
		);
});
