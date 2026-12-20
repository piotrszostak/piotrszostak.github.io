# Decyzje o projekcie portfolio

Wpis: data, decyzja, powód, odrzucone opcje. Własne założenia agenta oznaczone „(założenie)”. Zamkniętych tematów nie otwieramy bez nowego powodu.

## 2026-12-20 – start projektu

- **Wybory z formularza (ścieżka szybka):** wszystkie praktyki „zawsze” poza tymi w trybie „proponuj”: szkic, prototyp, słownik, makiety, kopia w prywatnym repozytorium, testy w przeglądarce, symulowani użytkownicy, telefon, tryb nauki, szybki start, przegląd zasad, ocena projektu. Nic pominiętego. Commity robi agent po każdym sprawdzonym kroku; karty przy każdej decyzji o wyglądzie i działaniu.
- **Aplikacja:** retro portfolio według makiet w Claude Design (https://claude.ai/artifact/LvtCvo6KTNAZC9sBcT23qu): wersja kosmiczna i jasna, wspólna lista projektów. Szczegóły ustali `/wypytaj`.
- **Technologia: czysty HTML/CSS/JS.** Powód: najprostsze w utrzymaniu, działa na każdym darmowym hostingu, bez bibliotek w stronie. Odrzucone: Eleventy (krok budowania, jedna biblioteka więcej), Astro (więcej zależności).
- **Zasady ogólne: wersja projektu** – ogólne zasady i skille jako propozycja w `.claude/do-centrali/`, nie do `~/.claude/`. Powód: pasuje do izolacji, bez ręcznego wklejania. Odrzucone: wersja z `~/.claude/CLAUDE.md` (zapis do `~/.claude/`).
- **Narzędzia: Node z systemu, w sandboksie.** Powód: Node jest w `/usr/bin`, więc bez wyjątków w ustawieniach i restartu. Odrzucone: kontener Podmana (zmiana ustawień, pobieranie obrazu).
- **Formatowanie i wyłapywanie błędów: Biome 2.6.11** (MIT/Apache, rdzeń zespołu w Europie). Odrzucone: Oxfmt + Oxlint (Oxfmt przed 1.0), Prettier + ESLint (dwa narzędzia, wolniejsze).
- **Typy: TypeScript 7.1.2 tylko do sprawdzania** (JSDoc, `checkJs`). Odrzucone: bez typów.
- **Czcionki, grafiki i komponenty w projekcie, z projektów open source**, ze źródłem i licencją każdego pliku; bez Google Fonts i CDN. Powód: odwiedzający nie wysyłają adresów do obcych serwerów (RODO), wymóg otwartych źródeł (prośba użytkownika).
- **Testy logiki: wbudowany `node:test`** – bez biblioteki (założenie).
- **Podgląd: serwer z Pythona** (`python3 -m http.server`) – bez biblioteki (założenie).
- **Typy wpisu projektu w `typy.d.ts`** według pól makiety (name, lang, desc, tags, url); do zmiany po `/wypytaj` (założenie).
- **Otwarte:** pochodzenie grafik z makiety (planety, tło, księżyc) – do ustalenia przed użyciem; bez źródła PD/CC0 szukamy zamienników.
