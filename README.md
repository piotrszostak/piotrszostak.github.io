# Portfolio – Piotr

Retro portfolio programisty: statyczna strona w czystym HTML, CSS i JavaScripcie, bez bibliotek i bez połączeń z obcymi serwerami. Czcionki i grafiki leżą w repozytorium, więc odwiedzający nie wysyłają swojego adresu do Google Fonts ani CDN.

Strona ma dwie wersje:

- jasna, czytelna lista projektów: <https://piotrszostak.github.io>
- kosmiczna, z pikselowymi planetami (klik otwiera kartę projektu): <https://piotrszostak.github.io/kosmos/>

Z jednej przechodzi się do drugiej, a obie pokazują tę samą listę projektów z `strona/dane.json`.

## Co jest w środku

- `strona/` – gotowa strona, która trafia na hosting (bez kroku budowania).
- `strona/dane.json` – imię, opis, kontakt i lista projektów; jedna lista dla obu wersji.
- `strona/kosmos/` – wersja kosmiczna.
- `testy/` – testy logiki (`node:test`).
- `oryginaly/planety/` i `skrypty-planet/` – oryginały grafik planet i skrypty, które przerabiają je na znaki przy projektach.
- `docs/decyzje.md` – dziennik decyzji: co wybrano i dlaczego.

## Uruchomienie u siebie

Wystarczy dowolny serwer plików na folderze `strona/`, np.:

```bash
python3 -m http.server 8000 --directory strona
```

i adres <http://localhost:8000>. Otwarcie `index.html` prosto z dysku nie wczyta danych – przeglądarka blokuje odczyt plików przez `file://`.

## Nowy projekt na stronie

Dopisz wpis do listy `projekty` w `strona/dane.json` (nazwa, język, opis po polsku i angielsku, tagi, link). Kod strony się nie zmienia. Projekt bez linku nie dostaje przycisku do repozytorium. Nieobowiązkowe pole `app` to adres działającej aplikacji webowej – dodaje przycisk „OTWÓRZ” („OPEN”).

## Sprawdzenie

```bash
npm install
npm run sprawdz
```

Uruchamia Biome (formatowanie i błędy), sprawdzenie typów TypeScriptem (z komentarzy JSDoc, nic nie jest budowane) i testy.

Przed wydaniem uruchom też testy głównych ścieżek w prawdziwej przeglądarce:

```bash
npm run testy-strony
```

Otwierają stronę w LibreWolfie zainstalowanym w systemie (`/usr/bin/librewolf`), bez pokazywania okna, i klikają jak gość: język, przejście między wersjami, karty planet, menu. Te same testy w Brave uruchamia `PRZEGLADARKA=brave npm run testy-strony`.

## Publikacja

Po każdym wysłaniu zmian na gałąź `main` GitHub Actions publikuje folder `strona/` na GitHub Pages (`.github/workflows/strona.yml`).

## Licencje

- Kod: MIT (`LICENSE`).
- Czcionki: SIL Open Font License 1.1.
- Grafiki: domena publiczna (NASA, stare ryciny z Wikimedia Commons).

Źródło i licencja każdego pliku: `strona/ZRODLA.md`.
