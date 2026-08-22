# User Stories

## Epic 1: Zero Hour Time Conversion

### US-001: View system time and Zero Hour Time side by side
**As a** użytkownik
**I want to** widzieć aktualny czas systemowy oraz jego odpowiednik w konwencji czasu godziny zero
**So that** mogę zrozumieć, która jest godzina w alternatywnym systemie mierzenia czasu

**Acceptance Criteria**:
- [ ] Given znane współrzędne geograficzne i aktualny czas systemowy, when strona jest załadowana, then aplikacja wyświetla czas systemowy oraz przeliczony czas godziny zero.
- [ ] Given dzień, w którym słońce wzeszło o godzinie X czasu lokalnego, when przeliczam czas na godzinę zero, then godzina 0:00 czasu zero odpowiada dokładnie godzinie X.
- [ ] Given upłynęło N godzin i M minut od wschodu słońca, when odczytuję zegar godziny zero, then wyświetlony czas to N:M w konwencji godziny zero.
- [ ] Given doba w konwencji godziny zero ma zmienną długość (zależną od czasu między kolejnymi wschodami słońca), when przeliczam czas blisko północy/kolejnego wschodu, then długość doby jest poprawnie przeskalowana (proporcjonalnie do rzeczywistego czasu między wschodami), a nie sztywno 24h.

**Priority**: P0
**Estimate**: M

---

### US-002: Real-time, smooth clock updates
**As a** użytkownik
**I want to** aby zegar czasu godziny zero aktualizował się płynnie na żywo
**So that** widzę zawsze aktualny czas bez konieczności odświeżania strony

**Acceptance Criteria**:
- [ ] Given otwartą aplikację, when czas płynie, then wyświetlany zegar (system + godzina zero) aktualizuje się automatycznie co najmniej raz na sekundę.
- [ ] Given aktualizację zegara, when sekundy/minuty się zmieniają, then zmiana jest wyświetlana płynnie (bez widocznego "skoku" lub przeładowania całej strony).
- [ ] Given aplikację otwartą przez dłuższy czas (np. >10 minut), when obserwuję zegar, then czas pozostaje zsynchronizowany z rzeczywistym czasem systemowym (brak driftu).

**Priority**: P0
**Estimate**: M

---

## Epic 2: Location Input

### US-003: Automatic geolocation detection
**As a** użytkownik
**I want to** aby aplikacja automatycznie pobrała moje współrzędne geograficzne
**So that** nie muszę ręcznie wpisywać lokalizacji, aby zobaczyć swój czas godziny zero

**Acceptance Criteria**:
- [ ] Given otwarcie aplikacji w przeglądarce mobilnej, when aplikacja prosi o dostęp do geolokalizacji i użytkownik wyrazi zgodę, then współrzędne są automatycznie pobrane i użyte do przeliczenia czasu.
- [ ] Given pobrane współrzędne, when trwa oczekiwanie na odpowiedź geolokalizacji, then aplikacja pokazuje stan ładowania zamiast pustego/błędnego ekranu.
- [ ] Given użytkownik już raz udzielił zgody w tej sesji przeglądarki, when odświeża stronę, then aplikacja ponownie automatycznie pobiera współrzędne bez dodatkowych kroków ze strony użytkownika (poza natywnym promptem przeglądarki, jeśli wymagany).

**Priority**: P0
**Estimate**: S

---

### US-004: Manual coordinate entry (fallback)
**As a** użytkownik
**I want to** móc ręcznie wpisać współrzędne geograficzne
**So that** mogę korzystać z aplikacji, gdy odmówię dostępu do geolokalizacji, lub sprawdzić czas godziny zero dla innej lokalizacji

**Acceptance Criteria**:
- [ ] Given użytkownik odmówił dostępu do geolokalizacji lub przeglądarka jej nie wspiera, when aplikacja wykrywa brak współrzędnych, then wyświetla formularz do ręcznego wpisania szerokości i długości geograficznej.
- [ ] Given ręcznie wpisane współrzędne w poprawnym zakresie (szerokość -90..90, długość -180..180), when użytkownik zatwierdzi formularz, then aplikacja przelicza i wyświetla czas godziny zero dla podanej lokalizacji.
- [ ] Given wpisane współrzędne poza dopuszczalnym zakresem lub w nieprawidłowym formacie, when użytkownik próbuje zatwierdzić formularz, then aplikacja wyświetla czytelny komunikat błędu i nie wykonuje przeliczenia.
- [ ] Given aplikację z automatycznie wykrytymi współrzędnymi, when użytkownik chce sprawdzić inną lokalizację, then ma dostępną opcję przejścia do ręcznego wpisania współrzędnych w dowolnym momencie.

**Priority**: P0
**Estimate**: S

---

## Epic 3: Sunrise Calculation Accuracy

### US-005: Accurate sunrise-based day boundary calculation
**As a** użytkownik
**I want to** aby moment wschodu słońca (a więc punkt "zero" doby) był obliczany dokładnie dla podanych współrzędnych i daty
**So that** mogę ufać, że wyświetlany czas godziny zero jest poprawny

**Acceptance Criteria**:
- [ ] Given znane współrzędne geograficzne i datę, when aplikacja oblicza wschód słońca, then wynik odpowiada rzeczywistemu czasowi wschodu słońca dla tej lokalizacji i daty (weryfikowalne względem uznanych źródeł astronomicznych, z tolerancją rzędu pojedynczych minut).
- [ ] Given różne szerokości geograficzne (np. równik, umiarkowane szerokości, blisko koła podbiegunowego, ale nie w jego obrębie), when obliczam wschód słońca, then wynik jest poprawny dla każdej z tych lokalizacji.
- [ ] Given zmianę pory roku (przesunięcie daty), when przeliczam wschód słońca dla tej samej lokalizacji, then wynik poprawnie odzwierciedla sezonową zmianę godziny wschodu.

**Priority**: P0
**Estimate**: M

---

### US-006: Graceful handling of missing sunrise (polar edge cases)
**As a** użytkownik
**I want to** zobaczyć czytelny komunikat, gdy dla mojej lokalizacji i daty słońce nie wschodzi (dzień/noc polarna)
**So that** rozumiem, dlaczego czas godziny zero nie może zostać obliczony, zamiast widzieć błąd aplikacji lub błędne dane

**Acceptance Criteria**:
- [ ] Given współrzędne, dla których danego dnia nie następuje wschód słońca (obszar okołobiegunowy), when aplikacja próbuje przeliczyć czas, then wyświetla jasny komunikat informujący o braku wschodu słońca zamiast przeliczonego czasu lub błędu technicznego.
- [ ] Given taki komunikat, when użytkownik go widzi, then nadal ma dostęp do formularza zmiany lokalizacji (US-004).

**Priority**: P1
**Estimate**: S

---

## Epic 4: Mobile Experience

### US-007: Mobile-first responsive interface
**As a** użytkownik korzystający z telefonu
**I want to** aby interfejs aplikacji był zoptymalizowany pod ekran mobilny
**So that** mam wygodne, czytelne doświadczenie na urządzeniu mobilnym

**Acceptance Criteria**:
- [ ] Given otwarcie aplikacji na ekranie o szerokości typowej dla smartfona (np. 360-430px), when strona się renderuje, then wszystkie elementy (zegary, formularz) są w pełni widoczne i czytelne bez konieczności przewijania w poziomie.
- [ ] Given interakcję dotykową (tap) na elementach formularza/przycisków, when użytkownik korzysta z aplikacji na telefonie, then elementy są wystarczająco duże i responsywne dla obsługi dotykowej.
- [ ] Given aplikację otwartą w przeglądarce mobilnej, when strona się ładuje, then czas ładowania i renderowania jest odpowiedni dla typowego połączenia mobilnego (bez zbędnych, ciężkich zasobów).

**Priority**: P0
**Estimate**: S
