# Data Model

## Note on Persistence

Zgodnie z Constitution (brak kont, brak historii, brak zbierania/przechowywania danych użytkowników), aplikacja **nie ma trwałego modelu danych ani bazy danych**. Poniższe "encje" to efemeryczne obiekty wartości (value objects / DTO) używane w ramach pojedynczego żądania przeliczenia czasu — nic nie jest zapisywane między requestami ani sesjami. Ostateczna decyzja, czy logika działa w 100% po stronie klienta, czy istnieje lekki backend bezstanowy do obliczeń, zapada w fazie Design.

## Entities (Transient Value Objects)

### Location
- latitude: Double (-90..90)
- longitude: Double (-180..180)
- source: Enum (GEOLOCATION | MANUAL)

Nie jest persystowana — istnieje tylko w pamięci przeglądarki/requestu na czas jednego przeliczenia.

### ZeroHourTimeResult
- systemTime: DateTime (ISO 8601, ze strefą czasową)
- location: Location
- sunriseTime: DateTime (obliczony wschód słońca dla podanej lokalizacji i daty, ISO 8601)
- zeroHourElapsed: Duration (czas, jaki upłynął od wschodu słońca do systemTime — podstawa wyświetlanego zegara godziny zero)
- dayLengthEstimate: Duration (szacowana długość bieżącej doby godziny zero — czas między dzisiejszym a jutrzejszym wschodem słońca dla tej lokalizacji)
- sunriseAvailable: Boolean (false w przypadku braku wschodu słońca danego dnia — dzień/noc polarna; US-006)

Nie jest persystowana — wynik obliczeń zwracany na żądanie, nieprzechowywany.

## Relationships
- ZeroHourTimeResult 1:1 Location (każdy wynik przeliczenia odnosi się do dokładnie jednej lokalizacji podanej w żądaniu).

## Indexes
- Nie dotyczy — brak trwałego magazynu danych, więc brak indeksów bazodanowych.
