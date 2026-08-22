# Vision

## Problem Statement
Konwencjonalny system mierzenia czasu (24h doba, stały punkt zero o północy) nie odzwierciedla naturalnego rytmu dnia wyznaczanego przez słońce. "Czas godziny zero" (Zero Hour Time) to alternatywny system, w którym godzina 0:00 danego dnia to moment wschodu słońca w danej lokalizacji — w efekcie długość doby jest zmienna, zależna od pory roku i szerokości geograficznej. Brakuje narzędzia, które w prosty sposób przeliczałoby aktualny czas systemowy na ten alternatywny system w czasie rzeczywistym, na podstawie współrzędnych geograficznych użytkownika.

## Target Users
Autor projektu oraz członkowie społeczności miłośników alternatywnych systemów mierzenia czasu — głównie osoby młode, korzystające z aplikacji przez przeglądarkę mobilną (mobile-first web app, brak dedykowanej aplikacji natywnej w MVP).

## Core Value Proposition
Dokładne, działające w czasie rzeczywistym przeliczanie czasu lokalnego (systemowego) na czas godziny zero, na podstawie momentu wschodu słońca dla podanych współrzędnych geograficznych.

## Success Metrics
- **Dokładność obliczeń** — poprawność matematyczna algorytmu wyznaczania wschodu słońca i przeliczenia czasu na konwencję godziny zero.
- **Poprawność dla różnych lokalizacji** — zegar działa prawidłowo dla szerokiego zakresu szerokości/długości geograficznych typowych dla MVP (z wyłączeniem ekstremalnych przypadków kół podbiegunowych — patrz Non-Goals).
- **Liczba wejść** — częstotliwość i liczba użycia aplikacji przez społeczność.

## MVP Scope

### Must Have (MVP)
- Real-time przeliczanie czasu systemowego na czas godziny zero na podstawie wschodu słońca dla danej lokalizacji.
- Automatyczne pobieranie współrzędnych geograficznych użytkownika (Geolocation API przeglądarki).
- Ręczne wpisanie współrzędnych jako fallback — gdy użytkownik odmówi dostępu do geolokalizacji lub chce sprawdzić czas dla innej lokalizacji.
- Płynne (animowane, "tykające" na żywo), czytelne wyświetlanie zegara czasu godziny zero obok czasu systemowego.

### Nice to Have (Future)
- Obsługa ekstremalnych szerokości geograficznych — dzień/noc polarna (koło podbiegunowe), gdzie słońce nie wschodzi danego dnia.
- Konta użytkowników.
- Historia / statystyki / zapisywanie ulubionych lokalizacji.
- Wybór dowolnej daty (przeszłej/przyszłej), nie tylko czasu bieżącego.

## Non-Goals (explicit, MVP)
- Brak kont użytkowników i logowania.
- Brak historii, statystyk ani zapisu danych między sesjami.
- Brak wsparcia dla kół podbiegunowych / dni i nocy polarnych.
- Brak przeglądania czasu dla dat innych niż bieżąca (tylko "teraz").
