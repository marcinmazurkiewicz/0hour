# Constitution

## Non-Negotiables
- Dokładność obliczeń wschodu słońca — algorytm musi być matematycznie poprawny i wiarygodny dla podanych współrzędnych.
- Mobile-first — aplikacja projektowana i testowana przede wszystkim pod przeglądarkę mobilną.
- Brak logowania/kont — aplikacja działa bez rejestracji i uwierzytelniania.

## Explicit Non-Goals
- Brak kont użytkowników i logowania.
- Brak historii, statystyk ani zapisu danych między sesjami.
- Brak eksportu danych.
- Brak zbierania/przechowywania danych użytkowników (privacy-first, stateless).
- Brak wsparcia dla kół podbiegunowych / dni i nocy polarnych (MVP).
- Brak przeglądania czasu dla dat innych niż bieżąca.

## Technical Constraints
- Obecne repozytorium zawiera generyczny szkielet Spring Boot (Java 25, JPA, Liquibase, PostgreSQL) wygenerowany przez Spring Initializr — brak twardych preferencji technologicznych ze strony właściciela projektu.
- Stack technologiczny (w tym decyzja czy backend/baza danych są w ogóle potrzebne, biorąc pod uwagę brak kont i danych do przechowywania) zostanie dobrany i uzasadniony w fazie Design.

## Timeline & Resources
- Timeline: brak twardego deadline'u.
- Team: solo dev (właściciel projektu).
- Constraints: brak.
