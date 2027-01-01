# portfolio

@HANDOVER.md

## Ten projekt

Retro portfolio programisty: statyczna strona w czystym HTML/CSS/JS w dwóch wersjach – kosmicznej (pikselowe planety, klik otwiera kartę projektu) i jasnej, czytelnej (lista projektów) – z przełącznikiem między nimi i jedną wspólną listą projektów. Wzór wyglądu: makiety w Claude Design https://claude.ai/artifact/LvtCvo6KTNAZC9sBcT23qu (tylko do odczytu, nie zmieniasz ich).

Komendy:
- uruchom: podgląd `portfolio` z `.claude/launch.json` (serwer Pythona na folderze `strona/`)
- formatuj: `npm run formatuj`
- testuj jeden plik: `node --test testy/<plik>.test.js`
- sprawdź wszystko: `npm run sprawdz` (Biome, typy TypeScriptem, testy)
- testy strony w przeglądarce (LibreWolf, przed wydaniem, nie w bramce): `npm run testy-strony`
- zbuduj: nie trzeba – `strona/` to gotowa strona do wysłania na hosting

Mapa: `strona/` – to, co trafia na hosting (strony, style, skrypty, czcionki, grafiki, lista projektów; `strona/kosmos/` – wersja kosmiczna); `testy/` – testy logiki (`node:test`); `testy-strony/` – testy głównych ścieżek w przeglądarce (`puppeteer-core`); `oryginaly/planety/` – oryginały grafik planet, których nie kasujesz przy sprzątaniu, a `skrypty-planet/` – skrypty, które je pobierają i przerabiają na znaki strony; `docs/decyzje.md` – dziennik decyzji.

Zasady tej aplikacji:
- Strona bez bibliotek i bez połączeń z obcymi serwerami: czcionki, grafiki i komponenty leżą w `strona/`, a nie z CDN ani z Google Fonts.
- Czcionki, ikony i inne komponenty bierzesz z projektów open source (np. czcionki na licencji OFL); obok pliku zapisujesz źródło i licencję (`strona/ZRODLA.md`).
- Lista projektów jest jedna, dla obu wersji; nowy projekt to nowy wpis na liście, bez zmian w kodzie stron.
- Typy w JS opisujesz komentarzami JSDoc; TypeScript tylko sprawdza (`checkJs`), nic nie buduje.
- Animacje wyłączają się przy `prefers-reduced-motion`; obie wersje działają z klawiatury i w rozmiarze telefonu.
- Pułapka: w `files.includes` Biome tylko konkretne pliki i foldery, bez wzorów typu `*.json` w katalogu głównym – w sandboksie łapią zaślepki (`.mcp.json`) i kończą się „Permission denied”.
- Pułapka: makiety to kanwa Claude Design – `read_artifact` nie pokazuje treści; czytaj `list_files` + `read_file` (`project/Main.dc.html` – kosmiczna, `project/Receipt.dc.html` – jasna). Google Fonts z makiet zamieniasz na czcionki w `strona/`.
- Pułapka: bramka commitu odrzuca w CSS odstępy w px (`gap`, `padding`, `margin`, `inset`) i kolory spoza zmiennych w `:root` – używaj skali `--oN` i kolorów z `strona/style.css`, nową wartość dopisz do skali.
- Pułapka: gdy `list_files`/`read_file` nie są podłączone, poproś o eksport makiety (zip) do `_prototyp/`; jej strony nie działają otwarte z pliku (`file://`), a `.claude/launch.json` jest w sandboksie tylko do odczytu – szablon rozwiń skryptem do zwykłego HTML.
- Pułapka: `typy.d.ts` zostaje w `include` `jsconfig.json` – bez żadnego pliku TypeScript kończy się błędem TS18003 („No inputs were found”).
- Pułapka: sandbox odrzuca pobieranie z internetu (`CONNECT tunnel failed, response 403`), dopóki nie podasz serwera w `allowed_domains` komendy (z `thumb.wikimedia.org` działa); podgląd pliku (`file://`) nie wczytuje obrazków z sieci, trzeba serwera z `launch.json`.
- Pułapka: archiwum (`zip`, `shutil.make_archive`) zapisuj poza pakowanym folderem – w środku pakuje samo siebie i rośnie w gigabajty.
- Pułapka: bramka odrzuca commit, gdy w `strona/` albo `testy/` są niezapisane zmiany spoza commita (nawet grafiki); przywrócenie (`git restore`) blokuje blokada gita – robi je użytkownik.
- Pułapka: podgląd z serwerem Pythona trzyma w przeglądarce stare CSS i JS – po zmianie przeładuj pliki przez `fetch(url, {cache: "reload"})` przed oglądaniem, inaczej widzisz starą wersję.
- Pułapka: gdy panel podglądu jest schowany, animacje CSS i zdarzenie `close` okna `<dialog>` prawie stoją – przed zrzutem dokończ animacje (`document.getAnimations()`, `finish()` albo `currentTime`), a przed wnioskiem „nie działa” zrób zrzut (budzi stronę) i sprawdź drugi raz.
- Pułapka: `min-height` na elemencie z `container: … / size` zeruje w Chrome `cqb` (orbity kosmosu spłaszczały się w niskim oknie) – najmniejszą wysokość daj rodzicowi, a układ oglądaj też w niskim oknie (1280×640).
- Pułapka: skrót licencji z API Wikimedia Commons pokazuje tylko jedną licencję – przed użyciem pliku przeczytaj szablony w treści jego strony (zdjęcie „PD-NASA” miało też CC BY za obróbkę).
- Pułapka: Biome odrzuca link z samą ikoną mimo `aria-label` (`useAnchorContent`) – nazwę daj w środku linku jako tekst z klasą `.ukryty` i `data-t`.
- Planeta z wyraźnym wzorem nie może mieć tyłu z lustrzanego odbicia, bo w obrocie widać oś symetrii: przed dodaniem projektu uruchom `node skrypty-planet/piksele.mjs <planeta> --sprawdz`, a przy ostrzeżeniu ustaw jej kąt `tyl` w `skrypty-planet/lista.mjs` i obejrzyj klatki 24 i 72.
- Pułapka: obrazów z `/tmp` nie da się obejrzeć (odczyt poza projektem jest zablokowany) – robocze zrzuty i klatki zapisuj w `_prototyp/` i kasuj po obejrzeniu.
- Pułapka: gdy mysz stoi, a element pod nią sam odjeżdża (animacja `transform`), Chrome nie odświeża `:hover` – co jest pod myszą, sprawdzaj w JS przez `elementFromPoint` (klasa `.pod-mysza` w `strona/kosmos/kosmos.js`).
- Pułapka: Chromium i Brave nie startują w sandboksie, także z `--no-sandbox` (`process_singleton_posix.cc … socket() failed: Operation not permitted`) – testy strony uruchamiasz w LibreWolfie, a w Brave robi to użytkownik (`PRZEGLADARKA=brave npm run testy-strony`).
- Próby na telefonie: ekran gaśnie po minucie i blokuje telefon – za zgodą użytkownika `adb shell svc power stayon usb`, na koniec `svc power stayon false`; niewydaną stronę otworzysz na nim przez `adb reverse tcp:<port podglądu> tcp:<port podglądu>`; płynność mierzy `dumpsys SurfaceFlinger --timestats` (warstwa `ChromeChildSurface`).
- Pułapka: podgląd nie umie włączyć `prefers-reduced-motion` ani zepsuć danych – oglądaj chwilową kopię strony w `strona/_proba-…/` (zmieniony warunek w CSS albo brak `dane.json`) i usuń ją przed commitem.

# Jak ze mną pracować

Ogólne zasady są w osobistym `~/.claude/CLAUDE.md`; tu tylko dodatki projektu i rozstrzygnięcia.

- W planie przed zmianą jest też punkt „Podagenci: które kroki równolegle”.
- Plan zmiany wyglądu albo ruchu ma wiersz „Gdzie”: telefon, komputer i każde inne miejsce z tym samym elementem (tu: wersja jasna, kosmiczna, karta projektu), z tym, co się tam zmieni. Domyślnie wszędzie to samo; wyjątek nazywasz i podajesz powód.
- Przy trzeciej prośbie o zmianę tego samego elementu proponujesz kartą ustawienie całości naraz: wartości (tempo, gęstość, jasność, rozmiar) – strona próbna z suwakami w `_prototyp/`, z której bierzesz moje ustawienia; układ (co gdzie stoi) – `/szkic` całego elementu w 2–3 wariantach.
- Moje „ok” na plan to wyraźna prośba o podagentów z punktu „Podagenci”. Po „ok” kroki idą jeden po drugim bez stawania. Przerwa tylko na kartę decyzji, sprawdzenie na telefonie albo błąd.
- Pod koniec kroku usuwasz własne pliki robocze (szkice, makiety po wyborze, stare kopie i wersje) i wymieniasz je w raporcie.
- `HANDOVER.md` jest w `.gitignore`: nie dodajesz go do commita.
- Moje zasady i skille (wygrywa z zasadą ogólną o `~/.claude/`): trafiają do tego projektu (`CLAUDE.md`, `.claude/skills/`), nigdy do `~/.claude/`. Przydatne też innym albo przyszłym projektom zapisujesz jako propozycję do centrali; przy zasadzie nagłówek może mieć `sekcja:` (nagłówek z `CLAUDE.md`), przy skillu `skill:` (jego nazwa). Cel „ogólne” to każda praca z Claude'em, „wzór” – projekty z centrali.
- Zaproponuj w porę także: `/na-telefonie` po zmianach dotyku, animacji albo wydajności; testy głównych ścieżek w przeglądarce, gdy strona działa od początku do końca (3–5 scenariuszy, uruchamiane przed wydaniem, nie w bramce); kopię w prywatnym repozytorium, gdy jest pierwszy działający kawałek (karta z porównaniem serwisów, konto zakładam sam); `/szybki-start` na początku sesji, gdy plan ma kilka wolnych kroków.

# Praca z kodem

- Dopóki „Ten projekt” wyżej nie jest uzupełniony: zaproponuj `/nowy-projekt`.
- Commit to samo `git commit -m "…"` (kilka `-m` na akapity), bez `cd`, `&&`, potoków i heredoca: w projekcie z kontenerem tylko taka komenda działa poza sandboxem, gdzie bramka może uruchomić kontener. Do commita dodajesz konkretne pliki (`git add <pliki>`), nigdy `git add -A` ani `git add .`: w sandboxie `git status` pokazuje puste pliki-zaślepki (`.bashrc`, `.gitconfig`, `.mcp.json`…), które nie są częścią projektu.
- Przed commitem uruchamiasz formatowanie projektu (komenda w „Ten projekt”; z kontenerem `./zbuduj formatuj`).
- Żadne elementy nie mogą się stykać (także ramki, linie i podkreślenia): między nimi zawsze odstęp ze zmiennej.
- Panel podglądu: wpis w `.claude/launch.json` dostaje `"autoPort": true`, a serwer bierze port ze zmiennej `PORT` (przez `sh -c`, gdy sam jej nie czyta); adres bierzesz z wyniku `preview_start`. Gdy mimo to odmawia („Port configured is already in use”), najpierw `preview_list` i użyj serwera, który już działa; dopiero potem nowa nazwa wpisu i port. Wyjątek: gdy na stałym porcie coś polega (`adb reverse` do telefonu, serwer odrzucający inny port), wpis zostaje bez `autoPort`, a zostaje krok z `preview_list`; powód zapisz w `CLAUDE.md` projektu.
- Przed prośbą o sprawdzenie na prawdziwym telefonie sprawdzasz sam, co się da: testy z udawaną przeglądarką telefonu (userAgent, ekran dotykowy) i podgląd w rozmiarze telefonu. Użytkownikowi zostawiasz tylko to, czego nie da się udać, i nazywasz to wprost.
- Własne skrypty projektu (grafiki, dane, import) trzymasz w osobnym folderze poza `narzedzia/` (planety: `skrypty-planet/`); w `narzedzia/` zostaje tylko to, co uruchamia bramka i kontener, bo każda zmiana tam pyta mnie o zgodę.

# Granice pracy

- Pracujesz wyłącznie w folderze tego projektu. Nie czytasz ani nie zapisujesz plików poza nim, w szczególności w katalogu domowym (`~/`). Wyjątek tylko do odczytu: skille z `~/.claude/skills/` (z ich plikami) i, dla `/post-mortem`, zapisy rozmów w `~/.claude/projects/`. Reszty `~/.claude/` nie czytasz.
- Gdy zadanie wymaga pliku spoza projektu, zatrzymaj się i poproś mnie o skopiowanie go do projektu albo o `/add-dir`.
- Blokady w `.claude/settings.json` (odczyt i zapis poza projektem, sandbox) to część projektu. Plików ustawień Claude Code (`.claude/settings*.json`, `.claude/hooks/`) nie zmieniasz sam, także gdy narzędzie zapyta mnie o zgodę na zapis. Gdy potrzebny jest wyjątek: karta decyzji z tym, co wyjątek otwiera, a po akceptacji zapisujesz propozycję `.claude/do-projektu/<krótka-nazwa>.md` z nagłówkiem między liniami `---` (samo `dlaczego:` jednym zdaniem) i samym fragmentem JSON pod nim, a mnie mówisz, żebym w edytorze centrali („Do zrobienia”) kliknął „Wgraj do projektu”, i przypominasz o restarcie. Fragment do wklejenia podajesz tylko, gdy edytora nie ma pod ręką (np. sesja w kontenerze bez dostępu do niego).
- `zbuduj`, `narzedzia/` i `.githooks/` (np. `SPRAWDZANE` i `SPRAWDZENIE` bramki) to pliki projektu, nie ustawienia: zmieniasz je sam narzędziami Edit i Write po mojej zgodzie w oknie, także bez kontenera, a nie Bashem ani propozycją do centrali (wyjątek: poziom kontenera, niżej).
- Na poziomie kontenera (`.claude/poziom` to `kontener`, sesja z `./claude-w-kontenerze`) `zbuduj`, `narzedzia/` i `.githooks/` są tylko do odczytu. Ich nowe wersje zapisujesz w `.claude/kontener/do-naniesienia/` pod tą samą ścieżką (np. `.claude/kontener/do-naniesienia/.githooks/pre-commit`), mówisz, co zmieniasz, i prosisz, żebym zamknął sesję i uruchomił `./claude-w-kontenerze` od nowa: pokaże różnicę i zapyta, czy nanieść. Commit robisz po naniesieniu. Narzędzia języka dopisujesz do `.claude/kontener/Containerfile` (obraz przebuduje się przy następnym uruchomieniu); osobnego kontenera narzędzi (`./zbuduj` z podmanem) tu nie ma, bo w kontenerze nie ma podmana.
- Gdy kontener jest dobrany (`./zbuduj` nie jest już zaślepką), narzędzia języka działają tylko w kontenerze, bez sieci. Komendy z siecią (`./zbuduj pobierz`, `odbuduj-narzedzia`, `aktualizuj-narzedzia`) uruchamiasz tylko za moją wiedzą i pokazujesz raport połączeń.
- Odmowa z sandboxa albo blokady to informacja, a nie przeszkoda do obejścia: powiedz, czego brakuje, i zaproponuj najwęższy wyjątek.
- Narzędzia z katalogu domowego (SDK, pamięć menedżera pakietów) nie da się otworzyć z ustawień projektu: Claude Code pomija tam `allowRead`/`allowWrite` pod `~/`. Proponuj narzędzia w folderze projektu (poza gitem, z kontrolą sum) albo instalację systemową; Java nie czyta `HTTPS_PROXY`, więc proxy sandboksa podajesz jej jako `-Dhttps.proxyHost/Port/User/Password` i `-Djdk.http.auth.tunneling.disabledSchemes=`.
