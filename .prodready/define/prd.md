# Product Requirements Document (PRD)

## 1. Executive Summary

**Product**: ZeroHourClock
**Problem**: Standardowy 24-godzinny system czasu nie odzwierciedla naturalnego rytmu dnia wyznaczanego przez wschód słońca. Nie istnieje proste narzędzie przeliczające czas systemowy na alternatywną konwencję "godziny zero", w której punkt 0:00 to moment wschodu słońca danego dnia w danej lokalizacji, a długość doby jest zmienna.
**Solution**: Mobilna aplikacja webowa, która na podstawie współrzędnych geograficznych (automatycznych lub wpisanych ręcznie) oblicza wschód słońca i w czasie rzeczywistym pokazuje obok siebie czas systemowy oraz jego odpowiednik w konwencji godziny zero.
**Target Users**: Autor projektu oraz społeczność miłośników alternatywnych systemów mierzenia czasu — głównie młodzi użytkownicy korzystający z przeglądarki mobilnej.
**Success Metric**: Dokładność obliczeń wschodu słońca, poprawność dla różnych lokalizacji, liczba wejść/użycia w społeczności.

## 2. Goals & Non-Goals

### Goals
- Dokładne, real-time przeliczanie czasu systemowego na czas godziny zero na podstawie wschodu słońca dla danej lokalizacji.
- Automatyczne pobranie współrzędnych przez geolokalizację przeglądarki, z ręcznym fallbackiem.
- Płynny, żywy zegar (aktualizacja min. raz na sekundę, bez przeładowań strony).
- Doświadczenie zoptymalizowane pod przeglądarkę mobilną.

### Non-Goals
- Brak kont użytkowników i logowania.
- Brak historii, statystyk, eksportu ani jakiegokolwiek trwałego zapisu danych — aplikacja jest w pełni bezstanowa po stronie serwera.
- Brak wsparcia dla ekstremalnych szerokości geograficznych (koło podbiegunowe) poza czytelnym komunikatem o braku wschodu słońca.
- Brak przeglądania czasu dla dat innych niż bieżąca.

## 3. User Personas

### Persona 1: Miłośnik alternatywnych systemów czasu
- **Context**: Młoda osoba, aktywna w niszowej społeczności zainteresowanej alternatywnymi sposobami mierzenia czasu, korzysta głównie z telefonu.
- **Pain Point**: Nie ma szybkiego, wygodnego sposobu na sprawdzenie "która jest godzina" w konwencji godziny zero dla swojej lokalizacji, bez ręcznego liczenia wschodu słońca.
- **Desired Outcome**: Otwiera stronę na telefonie i od razu widzi aktualny czas godziny zero, tykający na żywo.

## 4. Functional Requirements

### FR-1: Przeliczanie czasu (Epic 1)
- Wyświetlanie czasu systemowego i czasu godziny zero jednocześnie, z automatyczną, płynną aktualizacją co najmniej raz na sekundę, bez driftu względem rzeczywistego zegara.
- Długość doby godziny zero skalowana proporcjonalnie do rzeczywistego odstępu między kolejnymi wschodami słońca (nie sztywne 24h).
- **Acceptance**: patrz US-001, US-002 w `requirements/user-stories.md`.

### FR-2: Podawanie lokalizacji (Epic 2)
- Automatyczne pobranie współrzędnych przez Geolocation API przeglądarki, ze stanem ładowania podczas oczekiwania.
- Ręczny formularz wpisania współrzędnych jako fallback (odmowa dostępu, brak wsparcia przeglądarki, lub chęć sprawdzenia innej lokalizacji), z walidacją zakresu (-90..90 / -180..180).
- **Acceptance**: patrz US-003, US-004.

### FR-3: Dokładność obliczeń wschodu słońca (Epic 3)
- Algorytm wschodu słońca poprawny dla danej lokalizacji, daty i pory roku, weryfikowalny względem uznanych źródeł astronomicznych (tolerancja rzędu minut).
- Czytelny komunikat (nie błąd techniczny) w przypadku braku wschodu słońca danego dnia (dzień/noc polarna), z zachowanym dostępem do zmiany lokalizacji.
- **Acceptance**: patrz US-005, US-006.

### FR-4: Doświadczenie mobilne (Epic 4)
- Responsywny layout bez przewijania poziomego na szerokościach 360-430px, odpowiednio duże elementy dotykowe, szybkie ładowanie na połączeniu mobilnym.
- **Acceptance**: patrz US-007.

## 5. Non-Functional Requirements

- **Performance**: Zegar aktualizuje się płynnie (≥1x/s) bez zauważalnego driftu; szybkie ładowanie na sieci mobilnej.
- **Security**: HTTPS wymagane. Brak przechowywania danych osobowych/lokalizacyjnych po stronie serwera — dane geolokalizacyjne przetwarzane efemerycznie, minimalne ryzyko RODO.
- **Availability**: Deployment na własnym VPS (Docker); skala docelowa do ~100 użytkowników — brak wymagań wysokiej dostępności/skalowania horyzontalnego.
- **Budget**: Infrastruktura (VPS, domena) już posiadana; wyłącznie darmowe/open source biblioteki i narzędzia.

## 6. Data Model Summary

Aplikacja jest **bezstanowa** — nie ma trwałej bazy danych ani persystowanych encji (zgodnie z non-goals: brak kont, historii, zbierania danych).

### Transient Value Objects
- **Location**: współrzędne (latitude, longitude) i źródło (geolokalizacja / ręczne) — istnieje tylko na czas jednego przeliczenia.
- **ZeroHourTimeResult**: czas systemowy, lokalizacja, obliczony wschód słońca, czas od wschodu słońca (podstawa zegara godziny zero), szacowana długość bieżącej doby, flaga dostępności wschodu (dla obsługi dnia/nocy polarnej).

### Key Relationships
- ZeroHourTimeResult 1:1 Location — każdy wynik przeliczenia odnosi się do jednej podanej lokalizacji.

## 7. Scope & Timeline

- **MVP Features**: real-time przeliczanie czasu godziny zero; automatyczna geolokalizacja z ręcznym fallbackiem; płynny zegar; interfejs mobile-first; czytelna obsługa braku wschodu słońca (dzień/noc polarna).
- **Future Features**: pełne wsparcie kół podbiegunowych, konta użytkowników, historia/statystyki, wybór dowolnej daty.
- **Timeline**: brak twardego deadline'u.
- **Team**: solo dev.

## 8. Open Questions & Risks

- Wybór stacku technologicznego (w tym, czy backend/baza danych są w ogóle potrzebne, skoro logika mogłaby działać w 100% po stronie klienta) jest celowo odłożony do fazy Design — obecny szkielet Spring Boot/JPA/Liquibase/PostgreSQL w repozytorium jest generyczny i niewiążący.
- Ryzyko: dokładność algorytmu wschodu słońca wymaga weryfikacji względem wiarygodnego źródła referencyjnego (do ustalenia w Design/Plan) — jest to non-negotiable wg Constitution.
- Ryzyko: zachowanie przeglądarki wobec Geolocation API (uprawnienia, HTTPS-only w niektórych przeglądarkach) może wpływać na UX — do uwzględnienia w Design.

## 9. References

- Detailed user stories: `requirements/user-stories.md`
- Data model details: `data-model/entities.md`, `data-model/schema.sql`
- Test scenarios: `test-scenarios/*.feature`
- Constraints: `constraints.md`
- Constitution: `constitution.md`
