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

## 2026-12-20 – zakres pierwszej wersji (`/wypytaj`)

- **Pierwsza wersja = wersja jasna z makiety** (nagłówek, o mnie, lista projektów, kontakt, stopka). Powód: nie czeka na grafiki planet. Odrzucone: obie wersje od razu, najpierw kosmiczna.
- **Przycisk „✦ WERSJA KOSMICZNA” widoczny od pierwszej wersji, obok „PL | EN”**; do kroku 2 klik pokazuje pod nim dymek „Wersja kosmiczna już wkrótce” (PL/EN), który znika po ok. 4 s albo po kliknięciu obok, odczytywany przez czytniki ekranu. Zmienia wcześniejsze „przycisk ukryty do kroku 2” (prośba użytkownika). Odrzucone: okienko na środku z „OK”, chwilowa zmiana napisu na przycisku.
- **Treść: znaczniki z makiety** ([Twoje imię], [Projekt 01]…), użytkownik uzupełni później. Odrzucone: prawdziwe dane od razu.
- **Dwa języki, PL i EN, od pierwszej wersji.** Powód: od tego zależy kształt danych, później byłaby przeróbka. Odrzucone: tylko polski, tylko angielski, EN później.
- **Przełącznik „PL | EN” w nagłówku**, teksty zmieniają się w miejscu, wybór zapamiętany w przeglądarce. Odrzucone: osobne adresy (`/en/`).
- **Pierwsza wizyta: język z przeglądarki** (polski → PL, każdy inny → EN). Odrzucone: zawsze polski.
- **Jeden plik z danymi** dla obu wersji strony: o mnie, kontakty i projekty, każdy tekst w PL i EN (założenie: format JSON w `strona/`, wypełniany skryptem).
- **Grafiki: zamienniki PD/CC0** zamiast grafik z makiety o nieznanym pochodzeniu; źródła w `strona/ZRODLA.md`. Odrzucone: oryginały, same kształty CSS. Zamyka „Otwarte” wyżej.
- **Księżyc w nagłówku: zdjęcie NASA (domena publiczna) przerobione na czarno-biały raster kropkowy.** Odrzucone: księżyc z CSS, brak grafiki.
- **Czcionki z makiety** (Archivo Black, Atkinson Hyperlegible, Space Mono; w kroku 2 Press Start 2P, Pixelify Sans – wszystkie OFL) w projekcie (założenie, wynika z zasad projektu).
- **Hosting: GitHub Pages** (konto i wysyłka – użytkownik). Odrzucone: Codeberg Pages, decyzja później.
- **Przypadki skrajne (założenia):** projekt bez linku – bez przycisku GITHUB; pusta lista – napis „Projekty wkrótce”; telefon i klawiatura jak w makiecie (link „Przejdź do projektów”, widoczne obramowanie fokusu).
- **Nie robimy teraz:** wersja kosmiczna (krok 2: m.in. która wersja domyślna, czy przełącznik wersji jest zapamiętany), formularz kontaktowy, statystyki odwiedzin.

## 2026-12-20 – pierwszy plaster: wersja jasna

- **Dane w `strona/dane.json`**: imię, logo, rola i „o mnie” (PL/EN), kontakty, projekty (`name`, `lang`, `desc` PL/EN, `tags` jako lista, `url` opcjonalny). Napisy interfejsu (menu, przyciski, dymek) w `strona/teksty.js`, nie w danych (założenie: to nie treść o autorze). Złe dane (brak tłumaczenia, zły typ) dają komunikat ze wskazaniem pola, a na stronie „Nie udało się wczytać projektów” (założenie).
- **Język przeglądarki = pierwszy z listy preferowanych** (`navigator.languages[0]`); polski tylko, gdy jest pierwszy (założenie).
- **Czcionki w TTF** prosto z google/fonts, bez zamiany na WOFF2 – zamiana wymagałaby dodatkowego narzędzia (założenie, zaakceptowane w planie).
- **Księżyc: zdjęcie LRO (NASA/GSFC/ASU, PD) z rastrem `h6x6a`** – kropki widoczne, morza i kratery czytelne; odrzucone `h8x8o` (gubi kratery) i `o8x8` (wygląda jak szum).
- **Pas kropek nad kontaktem w CSS** zamiast obrazka z makiety (założenie).
- **Dymek „już wkrótce” ma szerokość przycisku i stoi pod nim** – na telefonie przycisk jest po lewej i szerszy dymek wychodził za ekran (założenie). Zamyka go też Escape.
- **Napisy zastępcze do czasu wczytania danych są ukryte** (żeby nie mignęło „Portfolio” przed imieniem) (założenie).

## 2026-12-21 – planety przy projektach

- **Sześć różnych planet zamiast faz księżyca** przy numerach projektów: z pierścieniem, z księżycem, w paski, z kraterami, z poświatą, z dwoma księżycami. Odrzucone: mieszanka różnych ciał (słońce, kometa, gwiazda…), wybór planety w danych projektu.
- **Rysowane w CSS, w rastrze kropek jak księżyc w nagłówku**; po szóstym projekcie kolejność zaczyna się od nowa. Powód: bez nowych plików i licencji. Dotyczy tylko małych znaków w wersji jasnej; grafiki planet wersji kosmicznej dalej PD/CC0.
- **Znak ma 60 px zamiast 48 px**, a raster jest gęstszy, żeby pierścień i kratery były czytelne (założenie).

## 2026-12-21 – grafiki planet przy projektach (zastępuje sześć planet z CSS)

- **24 prawdziwe planety, księżyce i stare ryciny z Wikimedia Commons, we wzorze „Kratka”**; od 25. projektu kolejność zaczyna się od nowa. Powód: wybór użytkownika na planszy. Rozmiar 60 px bez zmian.
- **Tylko domena publiczna.** Odrzucone: Jowisz w półcieniu (obróbka na CC BY 2.0); „Niebieska planeta” usunięta na prośbę użytkownika.
- **Gotowe pliki PNG 180×180 zamiast przeróbki w przeglądarce** – 3 punkty na piksel, ostre na telefonie; wczytują się dopiero przy przewijaniu (założenie).
- **Oryginały i skrypty zostają w gicie** (`oryginaly/planety/`, 2,3 MB, i `narzedzia/planety/`), poza stroną wysyłaną na hosting. Powód: prośba użytkownika, żeby dało się później zmienić grafiki. Zmiana wzoru: `node narzedzia/planety/przerob.mjs kropki` (także `paski`, `paski-skosne`, `kratka`).

## 2026-12-22 – publikacja repozytorium

- **Wersja jasna (czytelna) zostaje domyślna.** Powód: słowo użytkownika.
- **Repozytorium publiczne razem z warsztatem** (`CLAUDE.md`, `.claude/`, dziennik decyzji, bramka). Powód: nic tajnego, pokazuje sposób pracy. Odrzucone: czysta historia z jednym commitem bez tych plików.
- **Kod na licencji MIT**; czcionki dalej OFL, grafiki PD. Odrzucone: EUPL-1.2 (zmiany musiałyby zostać otwarte).
- **README tylko po polsku.** Odrzucone: dwujęzyczne, tylko angielskie.
- **Strona na GitHub Pages pod `piotrszostak.github.io`** (repozytorium o tej nazwie), publikowana przez GitHub Actions z folderu `strona/` – zwykłe Pages z gałęzi biorą tylko katalog główny albo `docs/`. Codeberg: tylko kopia kodu, bez Pages. Odrzucone: Codeberg Pages (osobna gałąź `pages` przy każdej zmianie).
- **Automat bez uruchamiania `npm run sprawdz`** – sprawdza bramka przed commitem (założenie).
- **W stopce licencji właściciel jako `piotrszostak`** (login GitHuba) (założenie).
- **Logo `piotrszostak`, imię „Piotr”** – jak adres strony; bez „Works”. Powód: słowo użytkownika.
- **Na liście trzy projekty z GitHuba: mindme, dlad, przepisy**; opisy z opisów i README repozytoriów (opis przepisów po angielsku – założenie).
- **Puste pole w `dane.json` („”) nie pokazuje się na stronie** (rola, „o mnie”, e-mail, LinkedIn) – nieuzupełnione dane ukryte bez zmiany formatu danych. Powód: prośba „resztę na razie ukryj”.
- **Czwarty projekt: centrala** (opis z repozytorium). Powód: prośba użytkownika.
- **Na razie tylko GitHub; przeprowadzka na Codeberg kiedyś** (wtedy Codeberg Pages albo inny hosting – do decyzji). Zastępuje „Codeberg: kopia kodu” wyżej.
- **Rola „twórca narzędzi” / „toolmaker”, tekst o mnie: wariant A4** (najkrótszy). E-mail: osobny alias (np. SimpleLogin), dopisany później – do tego czasu ukryty. LinkedIn: nie pokazujemy. Powód: wybór użytkownika w /wypytaj. Odrzucone: full-stack developer, programista JS/Python, dłuższe teksty o mnie.
- **Grafiki planet do awatara: 4 wzory × 24 planety w 360 px** w `_awatary/` (poza gitem), z jednorazowej kopii skryptu (założenie). Usunięte po wyborze.

## 2026-12-22 – poprawki i ciemna wersja

- **Imię w nagłówku: „Piotr Szostak”** (zastępuje „Piotr” wyżej). Powód: słowo użytkownika.
- **Strzałki w przyciskach rysowane (SVG jako maska w CSS), nie znaki czcionki** – znaki Space Mono w 15 px wychodziły nierówno; końce ścięte, wysokość wielkich liter, kolor tekstu. Odrzucone: przesuwanie znaków czcionki (założenie).
- **Ciemna wersja strony jasnej („nocny papier”)**: ciepła czerń, kremowe litery, przyciski odwrócone, księżyc i planety jasne na ciemnym. Odrzucone: czysta czerń i biel. Powód: wybór użytkownika w /wypytaj.
- **Start jak system gościa** (`prefers-color-scheme`); kliknięty wybór wygrywa i jest zapamiętany w przeglądarce. Odrzucone: zawsze jasna na start.
- **Przełącznik w menu obok PL | EN: JASNA | CIEMNA (LIGHT | DARK)**, w stylu wyboru języka. Odrzucone: przycisk z ikoną.
- **Wybór motywu ustawiany skryptem w `<head>` przed narysowaniem strony**, żeby jasna nie mignęła (założenie).

## 2026-12-22 – menu na telefonie

- **JASNA | CIEMNA zastąpione przełącznikiem** (zastępuje wpis wyżej): ramka jak przycisk z obrysem, kwadratowa gałka, rysowane słońce i księżyc (SVG jako maska, jak strzałki). Powód: prośba użytkownika o przełącznik w stylu strony. Ikony zamiast napisów – założenie, żeby zmieścić się w jednym wierszu na telefonie.
- **Prawdziwe menu (trzy kreski) tylko na telefonie**: w jednym wierszu logo, PL | EN, przełącznik i przycisk menu; pod przyciskiem PROJEKTY, KONTAKT, WERSJA KOSMICZNA. Na komputerze menu bez zmian. Trzy kreski znikają z logo na telefonie, przycisk menu stoi na prawym brzegu. Powód: wybór użytkownika (rekomendacje).
- **Kod kreskowy przy PROJEKTY zastąpiony pasem kropek jak nad „Napisz do mnie”**. Powód: wybór użytkownika.

## 2026-12-23 – menu z przyciskiem wszędzie

- **Menu z trzema kreskami także na komputerze** (zastępuje „tylko na telefonie” wyżej): prośba użytkownika. Trzy paski przy logo usunięte także na komputerze – założenie: obok przycisku menu wyglądały jak drugi taki przycisk.
- **Nazwisko w „O mnie” skaluje się do szerokości kolumny** (najwyżej 19 % jej szerokości), żeby „K” z SZOSTAK nie spadało do nowej linii na szerokim ekranie. Powód: zgłoszenie użytkownika.

## 2026-12-26 – aktualizacja z centrali 0fe5b89 → 6a03f32

- Aktualizacja z centrali 0fe5b89 → 6a03f32 (naniesiona z sesji centrali na prośbę użytkownika). Naniesione w `CLAUDE.md`: zasada o przekazaniu po sesji bez commita, blok JSON w propozycjach ustawień, „elementy się nie stykają”, narzędzia z katalogu domowego (Claude Code pomija `allowRead` pod `~/`). Usunięte wklejone linie o propozycjach `cel: projekt` (temat dla centrali, nie zasada).

## 2026-12-27 – aktualizacja z centrali 805c8bf → 1f46bdb

- Aktualizacja z centrali 805c8bf → 1f46bdb (naniesiona z sesji centrali na prośbę użytkownika). Naniesione w `CLAUDE.md`: krótka instrukcja użycia w raporcie, gdy narzędzie jest gotowe; wynik komendy uruchamianej przez użytkownika agent czyta z pliku.

## 2026-12-27 – aktualizacja z centrali 1f46bdb → 72aa629

- Aktualizacja z centrali 1f46bdb → 72aa629 (naniesiona z sesji centrali na prośbę użytkownika). Naniesione w `CLAUDE.md`: po „dalej” agent zaczyna ustalony krok bez osobnego „ok”.

## 2026-12-27 – ramka fokusu w nagłówku

- **Ramka fokusu przycisku menu i PL | EN rysowana do środka przycisku** (założenie): na zewnątrz dotykała przełącznika kolorów, a zasady nie pozwalają elementom się stykać. Odrzucone: większe odstępy w nagłówku – na telefonie zabrakłoby miejsca na logo.
- **Plan projektu w `docs/plan.md`** (z `/szybki-start`): etapy i stan kroków, bez powtarzania decyzji.

## 2026-12-27 – aktualizacja z centrali 72aa629 → a2b7100

- Aktualizacja z centrali 72aa629 → a2b7100 (z sesji centrali, za zgodą użytkownika). Propozycje ustawień tylko dla tego projektu idą do `.claude/do-projektu/` (nagłówek: samo `dlaczego:`), nie do `do-centrali/`; naniesione w `CLAUDE.md` i skillach obsługi.

## 2026-12-27 – projekty launchpad i wycisk

- **Nowe projekty: launchpad i wycisk**; kolejność 04 wycisk, 05 launchpad, 06 centrala (słowo użytkownika), planety zostają przy numerach. Powód: prośba użytkownika. Opisy i tagi z README repozytoriów (założenie).
- **Przy launchpadzie napisane, że to nieoficjalny fork Scratchpad Launchera** (założenie). Powód: uczciwość wobec autorów pierwowzoru, tak samo mówi README.
- **Tekst „O mnie” bez nazw języków, z treningiem i „na telefon i komputer”** (zastępuje wariant A4). Powód: wybór użytkownika; nie starzeje się przy nowym projekcie, a języki widać przy każdym projekcie. Odrzucone: wszystkie cztery języki, wersja bez tematów.

## 2026-12-28 – aktualizacja z centrali a2b7100 → c64e53e

- Naniesiona z sesji centrali, na prośbę użytkownika. Zasada „Duże zadanie … najpierw `/wypytaj`” zastąpiła zdanie o większej funkcji: obejmuje też przeprojektowanie, makiety i pracę kilku podagentów.

## 2026-12-28 – zasady ogólne tylko w jednym miejscu

- Z `CLAUDE.md` usunięte zasady, które są też w ogólnych (`~/.claude/CLAUDE.md`); zostały dodatki projektu, a z linii różniących się tylko różnica. Wybór użytkownika, powód: ok. 4,5 tys. tokenów mniej w każdej sesji i jedno źródło zasad. Skutek: bez zasad ogólnych (np. na innym komputerze) projekt nie ma ich kompletu; pełny zestaw jest we wzorze centrali.

## 2026-12-28 – aktualizacja z centrali c64e53e → cac44d5

- Naniesiona z sesji centrali, za zgodą użytkownika. Skill `aktualizuj-projekt` usuwa teraz `.centrala-aktualizacja/` przed sprawdzeniem projektu, a nie po nim, żeby narzędzia nie zgłaszały błędów z tego folderu.

## 2026-12-29 – aktualizacja z centrali cac44d5 → 6483352

- Naniesiona z sesji centrali, za zgodą użytkownika. Hook `.claude/hooks/adb-poza-sandboksem.js` odmawia komendom adb, które trafiłyby do sandboksa i nie widzą telefonu; test 31 w `/sprawdz-izolacje`.

## 2026-12-30 – aktualizacja z centrali 42cba5d → bdd6b39

- Naniesiona z sesji centrali, za zgodą użytkownika. Zmienia się tylko numer wersji: zmieniona zasada wzoru (model i wysiłek podagentów) jest w zasadach ogólnych (`~/.claude/CLAUDE.md`), a projekt nie ma jej u siebie.

## 2026-12-30 – aktualizacja z centrali bdd6b39 → db35cbf

- Naniesiona z sesji centrali, za zgodą użytkownika. Zmienia się tylko numer wersji: zmieniona zasada wzoru (model i wysiłek podagentów) jest w zasadach ogólnych (`~/.claude/CLAUDE.md`), a projekt nie ma jej u siebie.

## 2026-12-30 – aktualizacja z centrali db35cbf → c6a5453

- Naniesiona z sesji centrali, za zgodą użytkownika: nowy numer wersji. Okna zgody w `.claude/settings.json` (zgoda użytkownika na osobnej karcie): zwykła karta następnej sesji i odczyt danych sesji bez okna; start sesji w innym folderze, repozytorium, chmurze, zapisanym środowisku albo na innym komputerze dalej pyta.

## 2026-12-31 – ikonka karty przeglądarki

- **Uśmiechnięta pełnia z Noto Emoji (Google, wersja z 2020 roku, Apache 2.0)**, jeden plik SVG. Odrzucone: własny rysunek z twarzą Lenny face (ma być znaleziony, nie rysowany), pełnie Noto z 2017 i 2018 roku, żółty sierp z Noto, pełnie z Fluent Emoji. Powód: wybór użytkownika, księżyc znany z klawiatury Gboard.
- Założenie: bez zapasowego pliku PNG albo ICO; przeglądarka bez obsługi ikonek SVG pokaże swoją domyślną.

## 2026-12-31 – przycisk „OTWÓRZ” przy projektach

- **Projekt z działającą stroną ma drugi przycisk „OTWÓRZ” (EN „OPEN”)**: główny, pełny, a GITHUB w obrysie; strona otwiera się w tej samej karcie. Adres w nieobowiązkowym polu `app` w `dane.json`. Powód: prośba użytkownika, żeby od razu podejrzeć, co aplikacja robi.
- **Budzet i globtroter jeszcze nie na liście projektów** – oba za wczesne. Powód: słowo użytkownika (budzet), założenie (globtroter, w README opisany jako wczesny projekt).

## 2026-12-31 – nagłówek z czterech kwadratów

- **Cztery równe pola 48 × 48 px: PS (na górę strony), język, kolory, menu.** Powód: prośba użytkownika – elementy paska miały różne rozmiary, a nazwisko było na stronie dwa razy. Odrzucone: nazwisko w pasku i rola jako duży napis.
- **Pojedyncze przyciski języka i kolorów pokazują to, na co przełączą** (na polskiej stronie „EN”, na jasnej księżyc); zastępują „PL | EN” i suwak.
- **Pasek przypięty na górze przy przewijaniu.** Powód: wybór użytkownika.
- **Zmiana języka przeniesiona z paska do menu** jako przycisk z pełną nazwą („ENGLISH VERSION” / „POLSKA WERSJA”), nad „WERSJA KOSMICZNA”; w pasku zostają trzy pola: PS, kolory, menu (zastępuje „cztery pola” i napis „EN” wyżej). Powód: słowo użytkownika – „PS” obok „PL” wyglądało dziwnie. Założenia: pełna nazwa zamiast skrótu, oba przyciski równej szerokości, menu zostaje otwarte po zmianie języka.

## 2026-12-31 – gwiazdka i przełącznik dzień/noc w pasku

- **Pasek: PS, gwiazdka (wersja kosmiczna), przełącznik dzień/noc na dwa kwadraty (96 × 48 px), menu** (zastępuje pojedynczy przycisk kolorów i „trzy pola” wyżej). Powód: prośba użytkownika.
- **Przełącznik pokazuje stan, nie cel**: obie ikony widoczne, pełny kwadrat pod włączoną wersją, kliknięcie w dowolne miejsce przełącza. Plan zatwierdzony przez użytkownika.
- **„WERSJA KOSMICZNA” usunięta z menu**, bo zastępuje ją gwiazdka; do czasu powstania tej wersji klik pokazuje pod nią ten sam dymek „już wkrótce”.
- Założenie: dymek stoi pod dolną linią paska, z odstępem, i zawija się na bardzo wąskim ekranie.

## 2026-12-31 – wersja kosmiczna (`/wypytaj`)

- **Układ: planety na orbitach wokół słońca, jeden ekran** (zastępuje rozrzucone planety z makiety; reszta stylu – niebo, piksele, kolory, czcionki – z makiety). Powód: wybór użytkownika. Odrzucone: układ z makiety, równa siatka.
- **Słońce ma napis „PIOTR SZOSTAK”, a klik otwiera kartę „O mnie”** (rola, tekst, GITHUB, e-mail, gdy jest alias). Nie ma osobnych sekcji „O mnie” i kontaktu. Powód: wybór użytkownika. Odrzucone: te sekcje pod układem, duże imię na początku strony.
- **Planety krążą powoli (okrążenie 2–4 min) i stają** pod myszą, przy klawiaturze i przy otwartej karcie; przy ograniczonych animacjach stoją od początku. Odrzucone: nieruchome na orbitach.
- **Telefon: słońce u góry, planety na łukach orbit w dół**, raz z lewej, raz z prawej; stoją i lekko się unoszą. Powód: łatwo trafić palcem, nazwy się mieszczą. Odrzucone: cały układ pomniejszony.
- **Karta projektu na środku, cały ekran ciemnieje, strzałki do poprzedniej i następnej planety**; zamyka ją ×, Escape i klik obok. Treść: numer, język, nazwa, opis, tagi, OTWÓRZ (gdy jest `app`), GITHUB. Odrzucone: panel z boku, karta bez strzałek.
- **Pasek: PS, język pełnym słowem (ENGLISH / POLSKI), WERSJA JASNA.** Powód: kosmos jest jednym ekranem i zawsze ciemny, więc menu i przełącznik dzień/noc nic by tu nie robiły. Odrzucone: pasek jak w jasnej.
- **Własny adres `/kosmos/`**, gwiazdka w wersji jasnej będzie linkiem. Powód: da się wysłać link, a jasna nie wczytuje grafik kosmosu. Odrzucone: podmiana widoku pod tym samym adresem.
- **Główny adres zawsze otwiera wersję jasną**; język pamiętany wspólnie. Odrzucone: zapamiętywanie kosmosu.
- **Planety: nasze 24 zdjęcia i ryciny w grubych pikselach i kolorach z makiety**, ta sama przy projekcie w obu wersjach. Odrzucone: szukanie gotowych pikselowych planet na CC0.
- **Założenia pokazane w streszczeniu i przyjęte:** PS otwiera kartę słońca; podpowiedź „Wybierz planetę, żeby zobaczyć projekt, albo słońce, żeby poznać autora.”; strzałki po ostatnim projekcie wracają do pierwszego; słońce ze zdjęcia z domeny publicznej, gwiazdy w CSS; na razie bez planety z pierścieniem; więcej projektów = kolejna orbita; pusta lista = słońce i „Projekty wkrótce”; błąd danych = komunikat jak w jasnej.
- **Nie robimy:** dźwięków, linku do pojedynczej karty, dziennej wersji kosmosu, zmian w wersji jasnej poza gwiazdką.

## 2026-12-31 – wersja kosmiczna: budowa (kroki 1–5)

Wszystko w tym wpisie to założenia agenta.

- **Planety stają, gdy mysz jest nad planetą albo słońcem**, a nie w dowolnym miejscu układu: układ zajmuje prawie cały ekran i ruchu nie byłoby widać. Stają też przy fokusie z klawiatury i otwartej karcie.
- **Wszystkie planety mają tę samą prędkość kątową (okrążenie 180 s) i równe odstępy kątowe** – dzięki temu nigdy na siebie nie wpadają, czego pilnuje test. Odrzucone: szybsze orbity wewnętrzne.
- **Układ na telefon działa w oknie węższym niż 860 px**; krążenie tylko w szerszym.
- **Układ szeroki sprawdzony testem do 12 projektów** (od 9 trzy orbity i wyższa strona); w oknie około 860–950 px przy 12 projektach pola planet zachodzą na siebie o kilka pikseli.
- **Karta projektu ma stałą wysokość** (najdłuższy opis w obu językach), żeby strzałki nie uciekały spod kursora. Na telefonie planeta w karcie jest o połowę mniejsza.
- **Kolory planet to sześć kolorów z makiety po kolei**, nie prawdziwe barwy ciał niebieskich.

## 2026-12-31 – wersja kosmiczna: uwagi po obejrzeniu

- **Nazwisko tylko w pasku, słońce bez napisu** (zastępuje „PS” w pasku i napis na słońcu); oba dalej otwierają kartę „O mnie”. Powód: prośba użytkownika. Na telefonie nazwisko łamie się na dwa wiersze (założenie).
- **Karty bez strzałek i licznika**, także bez strzałek na klawiaturze (zastępuje „strzałki do poprzedniej i następnej planety”). Powód: prośba użytkownika. Karta ma teraz wysokość swojej treści, bo stała wysokość służyła tylko strzałkom (założenie).
- **Układ na telefon zostaje.**

## 2026-12-31 – bogatszy kosmos na komputerze (`/wypytaj`)

Tylko okno od 860 px szerokości. Powód: użytkownikowi wersja na komputerze wydała się uboga, a uwierało nudne tło i mało ruchu.

- **Większe słońce z poświatą, planety duże i małe na zmianę, pas planetoid i pikselowa mgławica w tle.** Odrzucone: samo bogatsze niebo; język i tagi widoczne stale przy planetach.
- **Po najechaniu (i przy fokusie z klawiatury) planeta rośnie, jej orbita świeci kolorem planety, a pod nazwą widać język i tagi.** Odrzucone: bez podpisu; tylko zmiana koloru nazwy.
- **Okrążenie 90 s** (zastępuje 180 s). Odrzucone: 45 s, bez zmian.
- **W tle: kometa co około 20 s, gwiazdy i mgławica przesuwają się lekko za myszą, poświata słońca pulsuje.** Przy ograniczonych animacjach wszystko stoi.
- Założenia: obrys fokusu na komputerze jest wokół nazwy planety (urosła tarcza przecinałaby dawny); podpis ma ramkę jak karta, bo planeta u góry kładzie go na słońcu; podpowiedź na dole znika, gdy widać podpis; duże planety dopiero od okna około 1440 × 900, bo na mniejszym się nie mieszczą.
- Założenia: dwie mgławice – błękitna u góry z lewej, różowa u dołu z prawej; pas planetoid krąży dwa razy szybciej niż planety i staje razem z nimi.
- **Naprawione: w oknie niższym niż około 770 px orbity spłaszczały się w linię** (także przy 9 i więcej projektach). Najmniejsza wysokość układu jest teraz na jego rodzicu; w niskim oknie strona się przewija.
- Założenie: gwiazdka w jasnej wersji to link z ukrytym tekstem „Wersja kosmiczna” zamiast `aria-label`. Odrzucone: wyłączenie sprawdzenia Biome w tym miejscu.

## 2026-12-31 – kosmos: „PS”, orbity z kamyków, obracające się planety

- **W pasku samo „PS”** (zastępuje pełne nazwisko w pasku), **a na słońcu po najechaniu i przy fokusie „O MNIE” / „ABOUT ME”.** Powód: prośba użytkownika. Na telefonie słońce jest bez napisu, bo palcem nie da się najechać.
- **Wszystkie orbity z pikselowych kamyków, jak pas planetoid** (zastępuje przerywane linie, także łuki na telefonie). Kamyki krążą razem z planetami, a orbita wyróżnionej planety świeci jej kolorem. Powód: prośba użytkownika.
- **Planety obracają się wokół własnej osi, cień stoi w miejscu**, także pod myszą i na telefonie. Powód: prośba użytkownika; metoda z filmu <https://www.youtube.com/watch?v=3fBORqGLCrs> (z jednego obrazu matematyka liczy resztę klatek). Druga półkula to lustrzane odbicie, bo zdjęcia pokazują jedną.
- Założenia: obrót trwa 18, 20 albo 23 s, żeby planety nie szły równo; planeta w karcie też się obraca; słońce nie.
- Założenie: klatki są policzone wcześniej i leżą w plikach grafik (96 na planetę, sześć widocznych planet waży razem około 160 KB zamiast 3 KB). Odrzucone: liczenie obrotu w przeglądarce – więcej kodu i pracy telefonu.
- Założenie: kamyki rysuje jedno płótno (canvas). Odrzucone: osobny element na kamyk, bo jest ich ponad 600 i ruszają się 15 razy na sekundę.
- Założenie: osiem planet ma w kosmosie węższy kadr niż w jasnej wersji, a Uran obrócone zdjęcie, bo brzeg zdjęcia dawał przy obrocie ciemną smugę.

## 2026-12-31 – kosmos: różne orbity, własne tempo, asteroidy, obrót bez lustra

- **Małe planety krążą na wewnętrznej orbicie (75 s), duże na zewnętrznej (120 s)** (zastępuje wspólne okrążenie 90 s i równe odstępy wszystkich planet). Małe obracają się wokół osi w 14–18 s, duże w 26–34 s. Powód: prośba użytkownika – każda planeta własnym tempem, duże wolniej.
- **Mijające się planety zasłaniają się w głębi: niższa na ekranie jest bliżej** (zastępuje zasadę, że planety nigdy się nie stykają). Najechanie wyciąga planetę na wierzch. Powód: wybór użytkownika. Odrzucone: mniejsze słońce i planety bez zasłaniania; tempo tylko trochę inne.
- **Orbity ciemniejsze o około 40% i każda inna**: gęstość, wielkość i odcień kamyków oraz własne tempo (100, 170 i 230 s, pas planetoid 50 s). Powód: prośba użytkownika.
- **Asteroida co około 5,5 s z jednego z sześciu kierunków**, mniejsza, ciemniejsza i pod wszystkimi obiektami (zastępuje kometę co 20 s). Powód: prośba użytkownika.
- **Planety z wyraźnym wzorem mają tył inny niż lustrzane odbicie przodu**; na razie `wnetrze-ziemi` (przepisy) i `mars-kanaly-1` (mindme). Powód: przy lustrze widać oś symetrii, zgłosił to użytkownik.
- Założenie: planety jednej orbity mają wspólne średnie tempo, a każda przyspiesza i zwalnia we własnym rytmie (najwyżej o 44%). Odrzucone: zupełnie różne tempo na jednej orbicie – planety doganiałyby się i długo szły jedna na drugiej.
- Założenie: przy 1–3 projektach jest jedna orbita i wspólne średnie tempo dużych i małych.
- Założenie: gdy planeta jest wyróżniona, nazwy planet schowanych pod nią znikają, bo wyglądały jak jej podpis.

## 2026-12-31 – kosmos: szybszy obrót, krótkie asteroidy, nieśmiałe gwiazdy, jaśniejące galaktyki

- **Planety obracają się wokół osi 2 razy szybciej**: małe w 7–9 s, duże w 13–17 s, w karcie 10 s (zastępuje 14–18, 26–34 i 20 s). Krążenie wokół słońca bez zmian. Powód: prośba użytkownika.
- **Asteroida błyska na około 0,5 s i przelatuje 1/10 okna**, każda w swoim miejscu, dalej średnio co 5,5 s (zastępuje przelot przez całe okno w 5 s). Powód: prośba użytkownika. Odrzucone: 1 s i 1/5 okna.
- **Osiem bladych gwiazdek, które co 6–11 s na chwilę jaśnieją**, i **środki galaktyk, które powoli jaśnieją i przygasają** (błękitna co 9 s, różowa co 11 s). Powód: prośba użytkownika. Tylko okno od 860 px; pod otwartą kartą i przy ograniczonych animacjach stoją.
- Założenie: asteroidy i nowe gwiazdki leżą poza galaktykami, bo galaktyki są nad nimi i by je zasłoniły.

## 2026-12-31 – ten sam górny pasek w obu wersjach

- **Pasek: PS (otwiera menu), przełącznik PL | EN na dwa kwadraty, na końcu ikona drugiej wersji** (zastępuje przycisk z trzema kreskami, zmianę języka w menu i pasek kosmosu z napisami ENGLISH i WERSJA JASNA). Powód: prośba użytkownika. PS nie prowadzi już na górę strony (robi to O MNIE), a w kosmosie nie otwiera karty słońca.
- **Menu: O MNIE, PROJEKTY, KONTAKT; w widoku czytelnym na dole przełącznik dzień/noc.** W kosmosie przełącznika nie ma, bo kosmos jest zawsze ciemny. Odrzucone: dzienny kosmos; przełącznik działający tylko na widok czytelny.
- **Kosmos ma własny styl paska, ale to samo zachowanie**, także przypięcie u góry przy przewijaniu. Powód: słowa użytkownika.
- **PS bez strzałki.** Powód: wybór użytkownika.
- W kosmosie O MNIE otwiera kartę słońca, KONTAKT tę samą kartę z fokusem na pierwszym przycisku kontaktu, a PROJEKTY przechodzi do pierwszej planety i ją wyróżnia (plan zatwierdzony przez użytkownika).
- Założenie: przyciski paska w kosmosie unoszą się bez tła, więc planety przewijają się pod nimi. Odrzucone: pełny ciemny pas – zasłaniałby gwiazdy i mgławicę.
- Założenie: przy błędzie danych menu w kosmosie znika, bo nie ma czego otworzyć.

## 2026-12-31 – kosmos: własna orbita każdej planety, sunące łuki na telefonie

- **Do 8 projektów każda planeta ma własną orbitę**: inny kształt, przechylenie do 6°, orbity blisko siebie i miejscami przecięte (zastępuje małe planety na wewnętrznej i duże na zewnętrznej). Powód: prośba i wybór użytkownika. Odrzucone: dwie orbity jak dotąd, tylko bardziej różne.
- **Pasy kamyków 2–3 razy szersze, każdy inny**, mogą na siebie zachodzić. Powód: prośba użytkownika („szersze orbity” rozumiane jako szersze pasy).
- **Trzy tempa okrążenia: ok. 67, 86 i 120 s, a planety mijają się pojedynczo** (zastępuje 75 i 120 s oraz równe odstępy, przy których trzy pary mijały się prawie naraz). Miejsca startu są dobrane szukaniem; test liczy mijania w całym cyklu 600 s. Powód: prośba użytkownika. Odrzucone: inne tempo każdej planety – w próbie zbijały się w kupki, do 7 par naraz.
- **Na telefonie łuki suną, na zmianę w obie strony, a planety stoją** (zastępuje stojące łuki). Powód: prośba użytkownika.
- Założenie: łuki suną 15–25 px/s i stoją pod otwartą kartą oraz przy ograniczonych animacjach; dotyk i fokus ich nie zatrzymują, bo planety i tak stoją.
- Założenie: od 9 projektów zostają trzy wspólne orbity i czasy 75, 120 i 165 s.

## 2026-12-31 – kosmos: przechylone osie planet, żarzące się słońce

- **Każda planeta obraca się wokół własnej osi, przechylonej o stały kąt 8–30°**, sąsiednie w przeciwne strony (zastępuje pionową oś wszystkich planet). Powód: prośba użytkownika. Kąty są dobrane na oko, a nie z astronomii, bo prawdziwy Merkury ma prawie 0° i nic nie byłoby widać.
- Założenie: przechył jest policzony w klatkach grafik (`os` w `narzedzia/planety/lista.mjs`). Odrzucone: obrócenie obrazka w CSS – przekręcałoby też cień i rozmywało piksele.
- **Słońce mniejsze o około 17% (240, 180 i 120 px), ze złotym brzegiem i szerokim blaskiem z pikselowej kratki** (zastępuje 288, 216 i 144 px, ciemny brzeg i trzy pierścienie). Powód: prośba użytkownika, plan zatwierdzony.
- **Blask żarzy się w dwóch warstwach: bliska co 3 s, daleka co 7 s.** Na telefonie, przy otwartej karcie i ograniczonych animacjach stoi.
- Założenie: planety trzymają odstęp od bliskiego blasku, tak jak dotąd od pierścieni, a na daleki, prawie przezroczysty, mogą wchodzić. Blask nie łapie kliknięć.
- Założenie: w karcie „O mnie” słońce też jest mniejsze (60 zamiast 72 px).

## 2026-12-31 – kosmos: planety lecą pod myszą, telefon tłoczny jak komputer

- **Planety nie zatrzymują się pod myszą** (zastępuje postój przy najechaniu na planetę albo słońce). Dalej rosną, mają podpis i świecącą orbitę. Powód: prośba użytkownika. Stają tylko przy fokusie z klawiatury i pod otwartą kartą, żeby dało się je wybrać bez gonienia.
- Założenie: co jest pod myszą, sprawdza skrypt co 0,1 s (klasa `.pod-mysza` zamiast `:hover`), bo gdy mysz stoi, a planeta odlatuje, przeglądarka zostawiała ją wyróżnioną.
- **Na telefonie pasy kamyków tak szerokie jak na komputerze i 2–3 razy gęstsze niż dotąd** (zastępuje wąskie sznurki). Powód: prośba użytkownika.
- **Na telefonie planeta obraca się w tę stronę, w którą suną kamyki jej łuku**: nieparzyste w lewo, parzyste w prawo; przechył osi z grubsza pasuje do łuku. Powód: prośba użytkownika. Na komputerze bez zmian.

## 2026-12-31 – kosmos: pochylona galaktyka

- **Za planetami kręci się pochylona galaktyka spiralna** z ok. 9000 pikselowych gwiazd: przy słońcu ciepłych, dalej różowych i fioletowych, na brzegu błękitnych. Na komputerze ma dwa ramiona, na telefonie cztery i 12 000 gwiazd, bo widać tylko jej wycinek. Pełny obrót trwa 4 minuty. Powód: prośba użytkownika („zaśmiecić bardziej te orbity, cała galaktyka, może pochylona”), wybór po obejrzeniu próby. Odrzucone: kosmos bez galaktyki.
- **Do 8 projektów orbity planet są pochylone razem z galaktyką, o 6,5–12°** (zastępuje przechylenia do 6° w obie strony). Galaktyka i pas planetoid mają 12°. Większe pochylenie (15° w próbie) nie mieści się w niskich oknach: planety wchodziłyby na blask słońca. Miejsca startu dobrane od nowa, planety dalej mijają się pojedynczo.
- Założenia: mgławice w rogach przygaszone do 55%, żeby nie walczyły z galaktyką; od 9 projektów wspólne orbity zostają poziome; galaktyka stoi pod kartą i przy ograniczonych animacjach.
- Założenie: gwiazdy rysuje osobne płótno, ok. 1,4 ms na klatkę, 15 razy na sekundę (zmierzone na komputerze, nie na telefonie).

## 2026-12-31 – kosmos: głębia planet i pochylone orbity na telefonie

- **Komputer: góra orbity to daleko, dół to blisko.** Daleka planeta ma 65% rozmiaru i 55% jasności, bliska pełne; kamyki orbit drobnieją i przygasają tak samo. Kształty orbit bez zmian. Powód: prośba użytkownika („że są dalej, dodaj głębię”). Planeta pod myszą albo z fokusem ma zawsze pełny rozmiar i kolor, a nazwy stałą wielkość i jasność (założenie: czytelność).
- **Telefon: każda planeta leży na środku własnej elipsy wokół słońca, wszystkie są pochylone o 18°**, każda w jednym kolorze i z ciemną przerwą do następnej (zastępuje koła i pasy tak szerokie jak na komputerze). Im niżej, tym bliżej: planety od ok. 75% do 100% rozmiaru. Powód: użytkownik widział „misz-masz”. Pochylenie większe niż 12° na komputerze to założenie po obejrzeniu: przy 12° na wąskim ekranie prawie go nie widać.
- **Telefon: wszystkie łuki suną i wszystkie planety obracają się w jedną stronę** (zastępuje ruch na zmianę). Powód: zgoda użytkownika na zmianę wcześniejszej decyzji; ruch na zmianę potęgował chaos.
- **Telefon: galaktyka ma 5000 gwiazd, dwa ramiona, 35% jasności i pochylenie orbit** (zastępuje 12 000 gwiazd i cztery ramiona). Powód: zasłaniała orbity.
- Założenia: rozmiar tarczy zmienia się co 2 px, więc piksele grafiki nie są po drodze idealnie równe; odrzucone skoki co całą krotność, bo planeta zmieniałaby rozmiar o jedną trzecią naraz. Kamyki łuków są losowe i gęstsze w środku pasa, bo równomierne układały się w sznurki.

## 2026-12-31 – kosmos: planeta w karcie obraca się jak kliknięta

- **Planeta w karcie ma kierunek i tempo klikniętej planety**: na telefonie w lewo, na komputerze w prawo, w 7–17 s (zastępuje stałe 10 s zawsze w prawo). Powód: wybór użytkownika; na telefonie karta kręciła się odwrotnie niż planeta pod nią. Odrzucone: wszędzie w lewo, bo na komputerze karta kręciłaby się odwrotnie niż kosmos.

## 2026-12-31 – narzędzia: skrypty planet w folderze `skrypty-planet/`

- **Skrypty grafik planet leżą w `skrypty-planet/`** (wcześniej `narzedzia/planety/`), treść bez zmian poza ścieżkami. Powód: ochrona `narzedzia/` obejmowała też te skrypty, więc każda ich poprawka pytała o zgodę (do 2026-12-31 w całym projekcie 24 okna na edycję i 5 na zapis, prawdopodobnie głównie stąd). Odrzucone: zawężenie albo zdjęcie ochrony `narzedzia/`, bo pilnuje ona narzędzi działających poza sandboxem.

## 2026-12-31 – aktualizacja z centrali c6a5453 → 0effd72

- Naniesiona z sesji centrali, na prośbę użytkownika. Nowa zasada w `CLAUDE.md`: własne skrypty poza `narzedzia/`. Dwie pozostałe (wiersz „Gdzie”, trzecia zmiana tego samego elementu) projekt już miał, bo stąd pochodzą.

## 2027-01-01 – opisy projektów zgodne z GitHubem

- **Opisy dlad i przepisów to opisy ich repozytoriów** (drugi język – tłumaczenie); pozostałe już się zgadzały. Powód: prośba użytkownika.
- **Tagi: dlad „self-hosted, yt-dlp”, przepisy „markdown, recipes”** – użytkownik podał też python i js, ale strona sama pokazuje język przed tagami, więc w tagach byłby drugi raz (założenie). Pisownia jak w tematach repozytoriów.

## 2027-01-01 – kosmos: karta bez numeru planety, spokojniejsze gwiazdy na telefonie

- **Karta projektu: nazwa, pod nią sam język, × w linii nazwy; „PLANETA 02” usunięte** (zastępuje układ „numer, język, nazwa”). Powód: prośba użytkownika, numer nic nie mówił. Odrzucone: język i tagi razem pod nazwą, bo na telefonie tagi łamałyby się na 2–3 wiersze. Karta słońca ma × tak samo.
- **Na telefonie zamiast dużych mrugających gwiazdek pięć nieśmiałych**, jak w tle na komputerze, w przerwach między orbitami. Powód: duże przebijały między kamykami orbit i za bardzo się wyróżniały. Na komputerze bez zmian, bo stoją w rogach poza orbitami.
- **Opis przepisów: „Moja kolekcja sprawdzonych przepisów.”**, jak w repozytorium (EN – tłumaczenie).
- Założenia: góra karty (planeta, nazwa, ×) zostaje na miejscu, gdy opis się przewija, zamiast osobnego wiersza na ×; poniżej 360 px szerokości nazwa ma 14 px, żeby „launchpad” mieścił się obok ×; w oknie niższym niż 480 px planeta w karcie jest mniejsza, jak na telefonie.

## 2027-01-01 – pasek: PS i PIOTRSZOSTAK

- **Wersja czytelna na komputerze: gdy duże nazwisko schowa się pod paskiem, kafelek PS zmienia się w długi PIOTRSZOSTAK** (PS wyjeżdża górą, nazwisko wlatuje od dołu, kafelek wydłuża się w prawo); na górze strony wraca PS. Powód: prośba użytkownika.
- **Kosmos na komputerze: zawsze PIOTRSZOSTAK, bez ruchu** (zastępuje „W pasku samo PS” z 2026-12-31). Powód: wybór użytkownika; kosmos mieści się na jednym ekranie, więc nie ma przewijania, które wywołałoby zmianę. Odrzucone: zmiana po najechaniu myszą, zmiana samoczynna po 3 sekundach, zostawienie PS.
- **Na telefonie w obu wersjach zostaje PS.** Powód: słowo użytkownika; w kosmosie długi napis się nie mieści. Odrzucone: nazwisko w dwóch wierszach.
- Założenia: „komputer” to istniejące progi szerokości, 800 px w czytelnej i 860 px w kosmosie; nazwisko jednym słowem, z pola `logo` w `dane.json`.

## 2027-01-01 – zachęta do wersji kosmicznej w opisie

- **Wersja czytelna: przycisk LEĆ W KOSMOS (FLY TO SPACE) z gwiazdką zamiast ZOBACZ PROJEKTY, a nad nim zdanie „Poniżej czytelna lista projektów, a w kosmosie te same projekty jako planety.”** Powód: prośba użytkownika; sama gwiazdka w pasku nie mówiła, dokąd prowadzi, a ma być widać, że czytelna lista jest już tutaj. Odrzucone: sam przycisk bez zdania, klikalny księżyc (przypadkowe kliknięcia przy przewijaniu na telefonie).
- Założenia: gwiazdka w pasku zostaje; do listy prowadzą menu i przewinięcie. Napis przycisku ma najwyżej 12 znaków, bo dłuższy spycha GITHUB do drugiego wiersza na telefonie (375 px).

## 2027-01-01 – ruch za kartą, szersze orbity na telefonie, ciała niebieskie

- **Pod otwartą kartą kosmos żyje dalej** (zastępuje postój pod kartą z 2026-12-31): krążą planety, suną orbity i galaktyka, mrugają gwiazdy. Powód: prośba użytkownika. Stają tylko przy fokusie z klawiatury i przy ograniczonych animacjach.
- **Telefon: pasy kamyków wokół orbit o ok. 60% szersze** (rozrzut 11 → 18 px, `ROZRZUT_LUKOW`). Powód: prośba użytkownika; po obejrzeniu 15 px poprosił o jeszcze odrobinę. Planety i odstępy między orbitami bez zmian.
- **„Planety” → „ciała niebieskie”** w zachęcie na stronie czytelnej i w podpowiedzi pod kosmosem, PL i EN (celestial bodies). Powód: prośba użytkownika.
- Założenia: „poszerz” to szerszy pas kamyków, a nie większe odstępy; kamyków jest tyle samo, więc pas jest trochę luźniejszy.

## 2027-01-01 – opis autora i zdanie o liście

- **Opis: „od sporządzania notatek, przez treningi i gotowanie, po zarządzanie kolekcjami multimediów”** (EN: from note-taking, workouts and cooking to managing media collections) zamiast „map myśli, muzyki, przepisów, treningu”. Powód: wybór użytkownika, jego słowa. Odrzucone: same czynności (rozrysowanie pomysłów, notowanie…), myślenie na pierwszym planie.
- **Zachęta: „Poniżej lista moich projektów…” / „Below is a list of my projects – in space, the same ones are presented as celestial bodies.”** Powód: angielskie zdanie napisał użytkownik; polskie dopasowane (założenie).

## 2027-01-01 – tył trzech planet i stopka bez roku

- **Centrala i launchpad mają tył inny niż lustrzane odbicie przodu** (kąt `tyl` w `skrypty-planet/lista.mjs`). Powód: zgoda użytkownika; przy lustrze widać oś symetrii.
- **Przepisy: tył z bocznego kawałka tej samej ryciny** (`kadrTylu`). Powód: użytkownik widział symetrię mimo tyłu bez lustra; wielki płomień ze środka ryciny wracał co pół obrotu, a żaden kąt tego nie zmieniał. Odrzucone: inna planeta dla przepisów.
- **Stopka „© Piotr Szostak”, bez roku, w obu wersjach strony.** Powód: rok się starzeje; stopkę w kosmosie dodał użytkownik.
- Założenia: w kosmosie od 860 px stopka stoi w lewym dolnym rogu, obok podpowiedzi, bo pod nią strona byłaby wyższa i dostałaby pasek przewijania; na telefonie na środku pod podpowiedzią. Znak „©” z czcionki Press Start 2P, bo w Pixelify Sans wygląda jak stopień.

## 2027-01-01 – testy głównych ścieżek w przeglądarce

- **`puppeteer-core` 26.3.0 (Google, Apache-2.0, 25 pakietów, tylko do testów) z LibreWolfem z systemu.** Powód: wybór użytkownika; Chromium nie startuje w sandboksie, a LibreWolf działa bez zmiany izolacji. Odrzucone: własny skrypt bez biblioteki (więcej kodu do utrzymania), Playwright (pobiera własne przeglądarki, najpewniej wyjątek w izolacji), Selenium, WebdriverIO, TestCafe, Cypress (nie umie najechać myszą), CodeceptJS, Taiko.
- **Te same testy można uruchomić w Brave** (`PRZEGLADARKA=brave`), ale tylko z terminala użytkownika; 2027-01-01 przechodzą tam 10 z 10. Powód: prośba użytkownika; daje to sprawdzenie silnika Chrome.
- Uruchamiane ręcznie przed wydaniem, nie w bramce commita (zasada projektu). Założenie: osobny folder `testy-strony/`, bo bramka uruchamia całe `testy/`.

## 2027-01-01 – próba na prawdziwym telefonie

- **Tryb dzienny deklaruje `color-scheme: only light`.** Powód: Brave na telefonie w trybie ciemnym sam przyciemniał stronę i gubił ikony; po zmianie sprawdzone na tym telefonie.
- **Kosmos bez ligatur (`font-variant-ligatures: none`).** Powód: złączone „fi” w Pixelify Sans wygląda jak „A” („files” czytało się „Ales”).
- **Liczba kamyków i gwiazd na telefonie bez zmian** (założenie). Powód: Nothing A059, ekran 90 Hz, średnio 81–84 klatki/s w spoczynku i 89 przy przewijaniu. Koszt: Brave zajmuje ok. 1,2 rdzenia z 8 przez cały czas; wersja jasna w spoczynku prawie nic. Zużycia baterii nie zmierzono (telefon był na kablu).
- **Duże „Ó” w przycisku OTWÓRZ w kosmosie zostaje takie, jakie jest w Press Start 2P** (wygląda jak małe). Powód: wybór użytkownika. Odrzucone: napis „URUCHOM”, przerabianie czcionki.

## 2027-01-01 – podpowiedź pod kosmosem znów z „planetą”

- **„Wybierz planetę, żeby zobaczyć projekt, albo słońce, żeby poznać autora.”** (EN: Pick a planet to see a project…) zamiast „Wybierz ciało niebieskie…”. Powód: prośba użytkownika; słońce też jest ciałem niebieskim, więc przeciwstawienie nie miało sensu.
- Założenie: zachęta na stronie czytelnej zostaje z „ciałami niebieskimi”, bo nie wspomina o słońcu.
- **Ciemne tło podpowiedzi leży na samym tekście, wiersz po wierszu**, a nie na całym akapicie. Powód: zgoda użytkownika; w oknie ok. 1000 px napis łamie się na dwa wiersze i szerokie tło ucinało mgławicę.
