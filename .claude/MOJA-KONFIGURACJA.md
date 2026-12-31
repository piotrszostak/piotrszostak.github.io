# Mapa konfiguracji projektu portfolio

Założony z centrali, dopasowany 2026-12-20 (formularz, ścieżka szybka). Następny przegląd (`/przeglad-zasad`): 2027-01-20.

Wyłączonych zasad i skilli nie ma. Praktyki „proponuj” działają na `/nazwa` albo po propozycji agenta (linia „Zaproponuj w porę” w `CLAUDE.md` i `skillOverrides` niżej); włączasz je na stałe w edytorze centrali.

| Co | Gdzie leży | Co robi | Jak wyłączyć |
| -- | ---------- | ------- | ------------ |
| Zasady pracy z agentem | `~/.claude/CLAUDE.md` (ogólne, od 2026-12-28 tylko tam) i `CLAUDE.md` (dodatki projektu) | styl rozmowy, karty decyzji, małe kroki z commitem, granice pracy | usuń linię |
| Wiersz „Gdzie” w planie | `CLAUDE.md`, „Jak ze mną pracować” (od 2026-12-31, z `/post-mortem`) | plan zmiany wyglądu mówi, co stanie się na telefonie, komputerze, w obu wersjach i w karcie | usuń linię |
| Trzecia zmiana tego samego elementu | `CLAUDE.md`, „Jak ze mną pracować” (od 2026-12-31, z `/post-mortem`) | karta z propozycją ustawienia całości naraz: suwaki albo szkic | usuń linię |
| Własne skrypty poza `narzedzia/` | `CLAUDE.md`, „Praca z kodem” (od 2026-12-31, z centrali) | zmiana skryptu projektu nie pyta o zgodę jak pliki bramki | usuń linię |
| Notatka dla następnej sesji | `HANDOVER.md` (poza gitem), wczytywana przez `@HANDOVER.md` w `CLAUDE.md` | nowa sesja zaczyna tam, gdzie skończyła poprzednia | usuń linię `@HANDOVER.md` |
| Skille ogólne | `~/.claude/skills/` (wspólne dla projektów, kopiuje je `./wgraj-ogolne` centrali) | procedury na `/nazwa` albo same, gdy pasują; spis w centrali (`KATALOG.md`) | w tym projekcie: `"<nazwa>": "off"` w `skillOverrides` w `.claude/settings.json` |
| Skille obsługi centrali | `.claude/skills/` | `/nowy-projekt`, `/aktualizuj-projekt`, `/sprawdz-izolacje` | usuń folder skilla |
| Blokada odczytu i zapisu poza projektem | `.claude/settings.json`, `permissions.block…OutsideWorkingDirectories` | narzędzia plikowe nie wychodzą poza projekt | usuń klucz (osłabia izolację) |
| Sandbox Basha | `.claude/settings.json`, `sandbox` | polecenia powłoki nie widzą `~/` (poza `~/.gitconfig` oraz `~/.claude/skills` i `~/.claude/projects`, otwartymi w `~/.claude/settings.json`) ani dysków w `/mnt`, `/media`, `/run/media`, ani gniazd pulpitu i usług użytkownika (`/run/user`, `/tmp/.X11-unix`), nie dostają zmiennych z tokenami (`sandbox.credentials.envVars`), idą bez pytania o zgodę | `"enabled": false` (osłabia izolację) |
| Dane konta w `~/.claude` | `.claude/settings.json`, `permissions.deny` (`Read(~/.claude/…)`) | narzędzia plikowe nie czytają kopii `.claude.json`, migawek powłoki, historii plików i innych danych sesji (Claude Code sam przepuszcza odczyt `~/.claude`) | usuń wpis (osłabia izolację) |
| Wyjątki spod sandboxa | `.claude/settings.json`, `sandbox.excludedCommands` | domyślnie `git merge`, `git worktree remove`, `git worktree prune`, `git config --remove-section` i `adb` (od 2026-12-01); z kontenerem także `./zbuduj …` i `git commit …` (Podman) działają poza sandboxem | usuń wpis |
| Strażnik wyjątku | `.claude/settings.json`, `permissions.ask` i `sandbox.filesystem.denyWrite` | Bash nie zmieni `zbuduj`, `narzedzia/`, `.githooks/` (a `.claude/hooks` i `.claude/skills` chroni sam Claude Code); Edit i Write pytają o zgodę; plików ustawień agent nie zmienia wcale, zmieniasz je sam | usuń wpis |
| Blokada gita | `.claude/hooks/blokada-gita.js` | zatrzymuje `push`, kasowanie zmian i historii, omijanie bramki | usuń wpis `PreToolUse` w ustawieniach |
| Hook adb | `.claude/hooks/adb-poza-sandboksem.js` (tylko poziom izolacji) | zatrzymuje adb z potokiem, przekierowaniem, `$(…)` albo inną komendą w linii, bo trafia wtedy do sandboksa i nie widzi telefonu; w odmowie podaje poprawną postać | usuń jego wpis `PreToolUse` w ustawieniach |
| Bez podpisu Claude | `.claude/settings.json`, `attribution` | commity i PR bez `Co-Authored-By` | usuń klucz |
| Bramka przed commitem | `.githooks/pre-commit`, włączona przez `./zaloz-projekt` | od początku zatrzymuje sekrety; sprawdzanie kodu ustawia `/nowy-projekt` | `git config --unset core.hooksPath` |
| Autor commitów | `.git/config` projektu, `user.name` i `user.email` | kopia z `~/.gitconfig`, bo sandbox go nie widzi; wpisują skrypty centrali | `git config --unset user.name` (commit agenta przestanie działać) |
| Wersja centrali | `.claude/centrala-wersja` | commit centrali, z którego pochodzi wzór; od niego `./aktualizuj-projekt` liczy zmiany wzoru | usuń plik (aktualizacje z centrali przestaną działać) |
| Dziennik decyzji | `docs/decyzje.md` | decyzje o aplikacji z powodem i odrzuconymi opcjami | — |
| Formatowanie i wyłapywanie błędów | `biome.json`, `npm run formatuj` | Biome formatuje i sprawdza JS, CSS, HTML i JSON w `strona/` i `testy/` | usuń z `sprawdz` w `package.json` |
| Sprawdzanie typów | `jsconfig.json`, `typy.d.ts` | TypeScript sprawdza JS opisany komentarzami JSDoc, nic nie buduje | usuń `tsc` z `sprawdz` w `package.json` |
| Testy logiki | `testy/*.test.js` | wbudowany w Node `node:test`, bez biblioteki | — |
| Sprawdź wszystko | `npm run sprawdz` | Biome, typy, testy; uruchamia go bramka (`SPRAWDZENIE` w `.githooks/pre-commit`) | wyczyść `SPRAWDZENIE` |
| Podgląd strony | `.claude/launch.json`, wpis `portfolio` | serwer Pythona na `strona/` w panelu podglądu, port z `PORT` | usuń wpis |
| Skille „proponuj” | `skillOverrides` (propozycja `.claude/do-centrali/skille-projektu.md`, wgrywasz w edytorze) | szkic, prototyp, makiety, na-telefonie, symulacja-uzytkownikow, szybki-start, przeglad-zasad, ocena-projektu tylko na `/nazwa` | usuń wpis w `skillOverrides` |

## Zmiany z edytora

- 2026-12-26: aktualizacja z centrali 6a03f32 → 805c8bf, naniesione proste zmiany: 1

- 2026-12-21: uprawnienia: dodane do sandbox.network.allowedDomains: commons.wikimedia.org

- 2026-12-20: uprawnienia: propozycja Claude'a – Praktyki z trybu „proponuj” mają się nie uruchamiać same, tylko na /nazwa albo po propozycji agenta.
