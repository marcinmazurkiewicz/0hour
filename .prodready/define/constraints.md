# Constraints

## Deployment
- Target: VPS (Docker), infrastruktura i domena już posiadane przez właściciela projektu.
- Region: n/a (self-hosted VPS).

## Scale
- Launch: do ~100 użytkowników (mała społeczność).
- 6 months: brak oczekiwanego istotnego wzrostu skali; wciąż rząd wielkości dziesiątek-setek użytkowników.

## Budget
- Infrastruktura: już posiadana (VPS, domena) — brak dodatkowego budżetu na hosting.
- Tooling: preferowane wyłącznie darmowe/open source biblioteki i narzędzia.

## Compliance & Security
- HTTPS wymagane.
- Brak zbierania/przechowywania danych osobowych ani lokalizacyjnych po stronie serwera → minimalne ryzyko RODO; dane geolokalizacyjne przetwarzane efemerycznie (na potrzeby jednego przeliczenia, bez trwałego zapisu).

## Tech Stack Preferences
- Language: brak twardych preferencji — do decyzji w fazie Design.
- Framework: brak twardych preferencji — do decyzji w fazie Design (obecny szkielet Spring Boot/Java 25 w repo jest generyczny i może zostać zmieniony/uproszczony wg rekomendacji z Design).
- Database: do decyzji w fazie Design — biorąc pod uwagę brak kont i danych do przechowywania, backend/baza danych mogą okazać się zbędne (logika przeliczania czasu godziny zero mogłaby działać w całości po stronie klienta).
- ORM: brak — do decyzji w fazie Design.
- Additional: właściciel projektu deleguje wybór stacku do fazy Design; priorytet: prostota, darmowe narzędzia, mobile-first.
