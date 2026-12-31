---
rodzaj: zasada
cel: wzór
sekcja: Praca z kodem
dlaczego: Skrypty do grafik leżały w chronionym folderze narzedzia/, więc każda ich poprawka otwierała okno zgody.
---

- Własne skrypty projektu (grafiki, dane, import) trzymasz w osobnym folderze poza `narzedzia/`; w `narzedzia/` zostaje tylko to, co uruchamia bramka i kontener, bo każda zmiana tam pyta mnie o zgodę.

Uwaga dla edytora: ochrona `narzedzia/` w ustawieniach zostaje bez zmian.
