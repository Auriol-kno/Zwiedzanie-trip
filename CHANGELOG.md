# CHANGELOG — I Was Here / Places & Memories

## 8.21.0 — Odkrywaj: chrześcijaństwo, judaizm, góry, narty i rowerowe zjazdy (2026-11-28)

- **5 nowych motywów w Odkrywaj, 21 szlaków, 121 obiektów** (90 nowych punktów + 31 miejsc z bazy): **Śladami chrześcijaństwa** (6 szlaków, 39 obiektów: Szlak Piastowski, sanktuaria, sakralny Kraków, UNESCO — Kościoły Pokoju, drewniane kościoły i cerkwie, gotyk Pomorza i Warmii, prawosławie), **Śladami judaizmu** (5 szlaków, 33 obiekty: Kazimierz i Podgórze, żydowska Warszawa, sztetle i synagogi wschodu, Łódź–Wrocław–Góra Kalwaria, miejsca pamięci Zagłady), **Górskie szlaki** (5 szlaków, 28 obiektów: Tatry, Karkonosze i Sudety, Beskidy–Gorce–Pieniny, Bieszczady, Góry Świętokrzyskie), **Trasy narciarskie** (3 szlaki, 13 ośrodków) i **Rowerowe zjazdy** (2 szlaki, 8 bike parków i sieci singletracków).
- Każdy motyw ma sekcję **Historia** (PL/EN), każdy nowy punkt — opis PL/EN, linki: strona oficjalna (gdy pewna), Mapa (Google Maps), Wikipedia (wyszukiwanie), oznaczenie „≈ współrzędne orientacyjne” (punkty bez weryfikacji OSM — sandbox bez dostępu do Nominatim). Informacje bezpieczeństwa: numer ratunkowy w górach 985 / +48 601 100 300, zasady TPN dla Orlej Perci, szacunek w miejscach pamięci.
- Nowy typ przystanku `poi:` w `data/szlaki.json` (słownik `pois`), w planach zapisywany jako `{t:'pt', name, lat, lon}` — Atlas go wyświetla i pokazuje na mapie; eksport Excel podaje nazwę. `sync_database.py` sprawdza punkty (PL/EN, współrzędne w Polsce, linki https). Nowe ikony motywów: krzyż, menora, góry, narty, rower.
- Testy: `test_planner.js --browser` (5 motywów, historia, punkty z linkami, zapis do planu, widok w Planach), `test_contrast.js` (+2 ekrany Odkrywaj). Cache `i-was-here-v8-21-0-20261128`, `APP_VERSION` 8.21.0.

## 8.20.0 — „Zaplanuj za mnie” w miastach i działający „Nowy plan podróży” (2026-11-24)

- **„✨ Zaplanuj za mnie — dzień po dniu”** także: w karcie miasta i miejscowości w Atlasie, w przewodniku regionu (sekcja Plan dnia, dla wybranej lub największej miejscowości) i w przewodniku Warszawy (hero). Link otwiera planer z wybranym miastem (`planer.html?city=…`); nieznane miasto wpisuje się w wyszukiwarkę planera.
- Planer obejmuje teraz 27 miast (próg 2 miejsca zamiast 5; plan uzupełniają miejsca do 40 km) — wszystkie 14 miast z mapy Atlasu.
- **„＋ Nowy plan podróży” / „＋ Nowy plan dnia”:** każdy plan ma wyszukiwarkę „Dodaj miasto, województwo lub miejsce…” (miasta, województwa, miejscowości i atrakcje z bazy; jedno dotknięcie dodaje pozycję, bez duplikatów); pusty plan podpowiada, jak dodać miejsca.
- Testy: `test_planner.js --browser` sprawdza przycisk w karcie miasta, dodawanie do nowego planu i planer dla Olsztyna. Cache `i-was-here-v8-20-0-20261124`, `APP_VERSION` 8.20.0.

## 8.19.0 — Czytelność i ustawienia domyślne (2026-11-24)

- **Czytelność (prośba właściciela: „nieczytelne żółte napisy”):** nowy test `tools/test_contrast.js` mierzy w Chromium kontrast każdego widocznego napisu z jego rzeczywistym tłem (WCAG: 4,5 : 1, duży tekst 3 : 1) na 21 ekranach i stanach (Atlas z zakładkami, warstwy, karta miasta, Odkrywaj, przewodnik regionu, Warszawa, planer) w PL i EN; przed zmianą 549 napisów poniżej progu, po zmianie 0. Test jest w CI.
- Żółte napisy na jasnych panelach (Odkrywaj: „← Wszystkie motywy”, nadtytuły motywów, liczba szlaków) → ciemna terakota `#8E4A1F`; jasne karty motywów, miast i miejsc w Atlasie; przyciski terakota `#A9592A` z kremowym tekstem; szare podpisy przyciemnione (`--sub`, `--sg-mut` `#4F5A57`); nieaktywne PL/EN i liczniki w chipach bez przyciemnienia przezroczystością; ciemniejsze barwy dni w planerze. Narzędzie `tools/fix_contrast.py` przyciemnia średnio jasne kolory tekstu (pomija ciemne motywy i style mapy Noc/Jasny/Teren).
- **Ustawienia domyślne (decyzja właściciela):** pierwsze uruchomienie po **polsku** (`brand-v5.js`, `<html lang="pl">`); warstwy mapy domyślnie: tylko **„Miejscowości i atrakcje”** (granice, nazwy województw, relief i ilustracje miast wyłączone); styl mapy **Atlas**. Zapisane wcześniej ustawienia użytkownika zostają.
- Pas „Wybierz miasto / Województwa”: usunięty artefakt (przycięty jasny cień kafelków tworzył prostokąt z uciętą prawą krawędzią) — pas sięga krawędzi ekranu i ma miejsce na cień.
- Cache `i-was-here-v8-19-0-20261124`, `APP_VERSION` 8.19.0.

## 8.18.0 — Wariant „Szałwia” (2026-11-24, do akceptacji)

- Wariant kolorystyki wg drugiej makiety właściciela: szałwiowo-szare tło `#E4E9E6`, kremowe karty `#F1F2EE`, akcent terakota `#C9773F` i brzoskwinia `#E9B48A`, łupkowy tekst `#33403F`, szałwia `#5F8580`. Przeliczenie z palety 8.16 narzędziem `tools/recolor_theme.py --theme sage` (dawniej `recolor_safari.py`); `assets/theme-sage.css` zastępuje `theme-safari.css`.
- „Soft UI”: przyciski wypukłe, **wybrany przycisk wklęsły** (wewnętrzny cień) — dolne menu, zakładki, chipy, tryby, PL/EN, przycisk Warstw po otwarciu.
- **Warstwy, +, − w pionowej kolumnie po prawej**; kadr całej Polski zostawia miejsce na kolumnę (`viewWindow` w `atlas.js`).
- Mapa Polski w menu: **jedna ramka** (płaska złota ramka kafelka), bez dodatkowego pierścienia CSS; tło kafelka **płaskie pomarańczowe ze stylizowanym słońcem i wzgórzami** zamiast gradientu (`build_logo.py`).
- Pełne, kryjące tła nagłówka, pasa miast, menu i planera — bez gradientów przejścia w przezroczystość i bez rozmycia tła.
- **Ikona aplikacji = kafelek z dłonią z menu** (decyzja właściciela 2026-11-24) na jasnym tle szałwii `#E4E9E6`, bez ciemnego kwadratu; generuje ją `tools/build_nav_mark.py` (uruchamiać po `build_logo.py`).
- Logo, kafelek mapy i ikona PWA przegenerowane. Cache `i-was-here-v8-18-0-20261124`, `APP_VERSION` 8.18.0.

## 8.17.0 — Motyw „Safari” (2026-11-24)

- **Decyzja właściciela:** kolorystyka i styl ikon według makiety „Safari” (załącznik 2026-11-24): kremowe tła `#F3ECDF` i karty `#FBF7EF`, oliwkowy akcent `#6B7A3A` (gradient `#8A9A4E` → `#4E5A2B`) z kremowym tekstem `#FFF8EA`, ciemnobrązowy tekst `#2B2A22`, złoto `#E6B34A`, pomarańcz słońca `#E08A3C`, miękkie ciepłe cienie. Zastępuje paletę „kulki na torze” (8.9).
- `tools/recolor_safari.py` przeliczył niebieskie barwy (odcień 198–250°) w arkuszach CSS, blokach `<style>` stron, `atlas.js` (krawędź mapy), `region.js`, `explore-themes.js` i w generatorach logo; style mapy Noc/Jasny/Teren, turkusowe morze „Pergamin” i znaczki miast bez zmian.
- Nowy `assets/theme-safari.css` (ładowany ostatni): kremowe dolne menu z oliwkową kapsułą aktywnej pozycji, jasne panele i nagłówek Atlasu, oliwkowe przyciski z kremowym tekstem, kremowy planer. Kolory dni w planerze: oliwka, pomarańcz, turkus, złoto, wrzos, brąz, butelkowa zieleń.
- Logo, kafelek mapy Polski w menu i ikona PWA przegenerowane (`build_logo.py`, `build_nav_mark.py`; PNG wyrenderowane w Chromium).
- Przewodnik Warszawy ma ciemne oliwkowe tło (dawniej granatowe) — pełne rozjaśnienie wymaga przebudowy tej strony.
- Cache `i-was-here-v8-17-0-20261124`, `APP_VERSION` 8.17.0.

## 8.16.0 — Planer „dzień po dniu” (2026-11-24)

- **Nowa strona `planer.html`** (wzorowana na rozwiązaniach aplikacji itinio z rolki Instagram wskazanej przez właściciela): kreator w 3 krokach — miasto (wyszukiwarka; „Pełny przewodnik” Warszawa i miasta z przewodników województw), długość (koło z liczbą dni 1–7 albo daty), zainteresowania w trzech strefach: ★ „Bardzo interesuje” (max 3), „Polecaj mi”, ✕ „Nie polecaj”; do tego tempo (~4/6/8 h) i transport (pieszo/auto/komunikacja).
- Pytanie „Chcesz plan dzień po dniu?” → „✨ Tak, zaplanuj za mnie” (animowana lista kroków z prawdziwą liczbą miejsc) albo „Zrobię to później” (zapis jako podróż w Planach).
- **Wynik:** mapa z trasami w kolorach dni i numerowanymi punktami (Leaflet + OSM; offline/bez Leaflet — mapa schematyczna SVG), „Pokaż wszystkie”, przełącznik dni ‹ Dzień N ›, „Optymalizuj trasę” (najbliższy sąsiad + 2-opt), karty miejsc z godziną przyjścia, czasem zwiedzania, redakcyjną wartością wizyty 1–5, godzinami otwarcia (Warszawa; ostrzeżenie „w tym dniu zamknięte” przy wybranych datach), czasy przejść między punktami, edycja (↑↓, przenieś do dnia, usuń, „+ Dodaj miejsce” z najbliższych propozycji), „Otwórz w Mapach Google” (wiele przystanków), „Zapisz w Planach” (każdy dzień jako plan dnia `iwh_days`), „Kopiuj plan”.
- Liczone lokalnie, bez AI i kluczy API: wybór według wartości wizyty i zainteresowań, grupowanie w dni (k-średnich), dopasowanie dnia do tempa (za długi dzień traci najsłabsze punkty, krótki dobiera bliskie). Czasy przejść to szacunek (odległość × 1,3). Małe miasta: plan uzupełniają miejsca do 40 km („w okolicy”) albo uczciwie mniej dni.
- Dane: `data/planer.json` generowany przez `tools/build_planner_data.py` (454 miejsca, 14 miast z ≥5 miejscami). Wejście: przycisk „✨ Zaplanuj za mnie” w zakładce Plany Atlasu. Dolne menu na planerze prowadzi do zakładek Atlasu.
- Testy: `tools/test_planner.js` (silnik: 26 sprawdzeń; `--browser`: przejście kreatora w Chromium, emulacja iPhone 13) w CI; `build_planner_data.py --check`. Podgląd jednoplikowy: `tools/build_planner_preview.py`.
- Cache `i-was-here-v8-16-0-20261124`, `APP_VERSION` 8.16.0.

## 8.15.0 — Dłoń „kliknij”, pojedyncza ramka, zwarty układ, atrakcje partia 4 (2026-11-15)

- **Mapa Polski w menu:** pojedyncza ramka (usunięty żółty pierścień CSS; zostaje złota ramka kafelka), zaokrąglenie dopasowane do kafelka, a zamiast niebieskiej pinezki w kafelku jest dłoń „kliknij” (`assets/brand-mark-nav.svg`, generowany przez `tools/build_nav_mark.py` z `brand-mark.svg`; ikona touch_app, Material Icons, Apache-2.0; delikatny ruch dotknięcia, wyłączany przy `prefers-reduced-motion`). Logo `brand-mark.svg` bez zmian.
- **Zwarty układ:** mniejsze odstępy w menu (wysokość 56 px, przyciski 48 px, FAB nadal 76 px i wycentrowany), w dolnym panelu Atlasu (chipy miast i województw) oraz w przewodniku regionu (hero, kafelki, tytuły sekcji, chipy, wyszukiwarka, karta planu dnia).
- **Atrakcje, partia 4:** 14 nowych miejsc z historiami ≥10 zdań PL i EN: Kraków (Muzeum Czartoryskich, Kościół św. Piotra i Pawła, Planty), Gdańsk (Złota Brama, Zielona Brama), Poznań (Jezioro Maltańskie, Brama Poznania, Stary Browar), Wrocław (Hala Targowa, Dworzec Główny), Łódź (Cmentarz Żydowski, Pasaż Róży), Lublin (Plac Litewski), Bydgoszcz (Kanał Bydgoski). Współrzędne orientacyjne, linki Wikipedii niesprawdzone. Razem 270 historii redakcyjnych.
- Cache `i-was-here-v8-15-0-20261115`, `APP_VERSION` 8.15.0.


## 8.14.0 — Atrakcje miast, partia 3 (2026-11-14)

- 12 nowych atrakcji z historiami ≥10 zdań PL i EN: Białystok (Centrum Zamenhofa), Rzeszów (Zamek Lubomirskich), Olsztyn (Wysoka Brama, Konkatedra św. Jakuba), Opole (Katedra, Amfiteatr), Bydgoszcz („Przechodzący przez rzekę”, Katedra), Gdynia (Dar Pomorza, Klif Orłowski), Sopot (Krzywy Domek, Grand Hotel). Zielona Góra i Gorzów bez nowych pozycji (Kielce miały już 14).
- Współrzędne orientacyjne, linki Wikipedii niesprawdzone, historie redakcyjne do przeglądu; ta partia ma zwykle mniej pozycji na miasto, bo nie ryzykowałem nieznanych faktów. Razem 256 historii redakcyjnych.
- Cache `i-was-here-v8-14-0-20261114`, `APP_VERSION` 8.14.0.

## 8.13.1 — Mapa Polski wycentrowana w menu (2026-11-14)

- Decyzja właściciela: ikona mapy Polski w dolnym menu jest obniżona i wycentrowana w pionie z ikonami menu; nadal większa od nich, rozmiar bez zmian (76 px; 66 px na ≤360 px). Wysokość menu na stronach regionu i Warszawy taka sama jak w Atlasie. Zastępuje „wystaje ok. 50 %” z 8.11.0.
- Test przeglądarkowy sprawdza wycentrowanie (±4 px). Cache `i-was-here-v8-13-1-20261114`.

## 8.13.0 — Atrakcje miast, partia 2 (2026-11-13)

- 17 nowych atrakcji redakcyjnych z historiami ≥10 zdań PL i EN: Wrocław (Aula Leopoldina, Ogród Japoński, Ogród Botaniczny), Łódź (Muzeum Kinematografii, Park Źródliska i Palmiarnia, Biała Fabryka), Lublin (Archikatedra i Wieża Trynitarska, Trybunał Koronny i Rynek, Muzeum Wsi Lubelskiej), Katowice (Katedra Chrystusa Króla, Giszowiec, Szyb Wilson), Szczecin (Bazylika św. Jakuba, Brama Portowa), Toruń (Ratusz Staromiejski, Katedra św. Janów, Ruiny Zamku Krzyżackiego). Legenda o diable w Lublinie oznaczona jako legenda.
- Współrzędne orientacyjne (`coordinateStatus: orientacyjne`) i niezweryfikowane linki Wikipedii, jak w 8.12.0; do sprawdzenia tam, gdzie jest sieć (`verify_coordinates.py --apply`). Historie redakcyjne, do przeglądu.
- Razem 244 historie redakcyjne. Cache `i-was-here-v8-13-0-20261113`, `APP_VERSION` 8.13.0.

## 8.12.0 — Atrakcje miast, partia 1: Gdańsk, Kraków, Poznań (2026-11-13)

- 14 nowych atrakcji redakcyjnych, każda z historią ≥10 zdań PL i EN (`data/historia/`): Gdańsk (Bazylika Mariacka, Wielka Zbrojownia, Wielki Młyn, Kościół św. Katarzyny, Twierdza Wisłoujście), Kraków (Sukiennice, Barbakan i Brama Floriańska, Collegium Maius, Kopiec Kościuszki, Smocza Jama; legenda oznaczona jako legenda), Poznań (Ratusz, Fara, Zamek Cesarski, Cytadela).
- **Współrzędne są orientacyjne** (`coordinateStatus: orientacyjne`): z tego środowiska nie ma dostępu do OSM/Nominatim. Do weryfikacji `tools/verify_coordinates.py --apply` tam, gdzie sieć jest dostępna. Linki do Wikipedii nie zostały jeszcze sprawdzone.
- Historie napisane redakcyjnie z ogólnie znanych faktów; przed publikacją warto je przejrzeć. Pozostałe miasta (lista ok. 336 pozycji) w kolejnych partiach.
- Cache `i-was-here-v8-12-0-20261113`, `APP_VERSION` 8.12.0.

## 8.11.0 — Pływająca mapa Polski w dolnym menu (2026-11-13, scalenie po „Scal”)

- Decyzja właściciela: mapa Polski (`#atlasFloat.poland-fab`) przeniesiona z nagłówka do **środka dolnego menu**, w miejsce dawnych Planów. Jest większa od ikon menu (76 px, 66 px na ≤360 px) i wystaje ok. 50 % nad menu (żółta obwódka, cień). Zawsze prowadzi do całej mapy Polski; w Atlasie wywołuje `home()` bez przeładowania.
- Menu: **Mapa · Odkrywaj · [mapa Polski] · Plany · Profil**. Pieczątki wyszły z menu i otwierają się z Profilu (karta „Pieczątki”, `?tab=passport` nadal działa; w menu świeci wtedy Profil).
- Zmienione: `atlas.html`, `index.html`, `region.html` (FAB w `<nav id="appNav">`), `assets/app-nav.js` (`ORDER`), `assets/app-nav.css`, `assets/atlas-plans.js`; testy `tools/test_atlas.py`, `tools/test_browser.js`.
- Cache `i-was-here-v8-11-0-20261113`, `APP_VERSION` 8.11.0. Sprawdzone w Chromium iPhone 13; nie testowane na prawdziwym iPhonie.
- Nadal do zrobienia: import atrakcji miast wojewódzkich z obszernymi opisami (≥10 zdań PL i EN).

## 8.10.2 — Duże przyciski krasnali (2026-11-13, PR do scalenia po „Scal”)

- Sekcja „Wrocław — szlakiem krasnali”: przyciski „Pokaż / Schowaj krasnale na mapie” i „Ukryj / Pokaż znalezione krasnale” zamiast małych pigułek (11 px) są dużymi przyciskami (min. 56 px, 16 px tekst, ikona, pełna szerokość na telefonie, dwie kolumny od 560 px). Włączony stan jest błękitny z granatową ramką, a etykieta zmienia się na przeciwną akcję (np. „Schowaj krasnale z mapy”). Identyfikatory `#showDwarfs` i `#hideFoundDwarfs` bez zmian.
- Cache: `i-was-here-v8-10-2-20261113`; `APP_VERSION` kopii JSON 8.10.2. Sprawdzone w Chromium iPhone 13; nie testowane na prawdziwym iPhonie.
- Zebrano listę ok. 336 atrakcji w 17 miastach wojewódzkich (bez Warszawy) jako materiał do importu (dokument w claude.ai, bez współrzędnych). Import wymaga weryfikacji współrzędnych w OSM i historii ≥10 zdań; nie jest częścią tej wersji.

## 8.10.1 — Styl Noc: czytelne napisy (2026-11-13, PR do scalenia po „Scal”)

- Naprawiony stary błąd stylu **Noc** (z wersji sprzed 8.9.0): etykiety miast były czarnymi plamami, a „I WAS HERE” granatowe na granatowym. Przyczyny: w stylu Noc zmienna `--cream` to ciemne tło `#0e1533`, z którego brały kolor napisy, oraz reguła obrysu 5 px (wyższa specyficzność niż pigułka etykiety) przykrywająca tekst.
- `assets/theme-marbles.css`: blok „8.10.1” tylko dla `body[data-style=night]`: jasny tekst etykiet (bez obrysu), jasny napis „I WAS HERE” i „PLACES & MEMORIES”, jasne obrzeże pinezek. Style Atlas, Jasny i Teren bez zmian.
- Cache: `i-was-here-v8-10-1-20261113`; `APP_VERSION` kopii JSON 8.10.1. Sprawdzone w Chromium iPhone 13 (zrzuty przed/po); nie testowane na prawdziwym iPhonie.

## 8.10.0 — Mapa „Pergamin”: ciepła, przyjazna kolorystyka Atlasu (2026-11-13, PR do scalenia po „Scal”)

- Na polecenie właściciela (wzór: załączona grafika mapy, „troszeczkę cieplejsza”) styl **Atlas** ma nową kolorystykę mapy: kremowy ląd, turkusowe morze `#5EAEB9`, terakotowe góry, zielone lasy, pomarańczowe pinezki `#E5541B` i granica `#E5571C`, papierowe kraje sąsiednie `#F6EAD0`, ciepłe rzeki i jeziora `#4AA0B5`. Wybrany spośród pięciu wariantów (A „Pergamin”; B–E: Leśna, Miętowa, Lawenda, Lodowy błękit).
- `assets/poland-relief.webp` przekolorowany z oryginalnego reliefu (nizina → krem, góry → terakota; geometria i cieniowanie bez zmian). Relief jest wspólny, więc widać go też w stylach Jasny, Noc i Teren; ich własne kolory zostają.
- `assets/theme-marbles.css`: reguły ograniczone do stylu Atlas (`body:not([data-style=light]):not([data-style=night]):not([data-style=terrain])`): tło morza (`#atlasApp`), sąsiedzi, granice, rzeki, ciemne napisy skali/kompasu/źródła na jasnym lądzie, zielone drzewa (`.atlas-forest`). `assets/atlas-premium.css`: pinezki miast czytają `--pin`, `--pin-edge`, `--pin-dot` (domyślnie jak dotąd `--amber`/`--cream`), stany odwiedzone/zaplanowane/wybrane bez zmian.
- UI (menu, przyciski, błękitny akcent `#28A6F4`) bez zmian.
- Cache: `i-was-here-v8-10-0-20261113`; `APP_VERSION` kopii JSON 8.10.0. Testy: sync_database (bez diffu), test_bundle, test_atlas, `node --check`, test_browser.js, test_dwarfs.js przeszły w Chromium (iPhone 13). Nie testowano na fizycznym iPhonie.
- Znany, wcześniejszy błąd stylu **Noc** (czarne plamy zamiast napisów miast, ciemne „I WAS HERE”) naprawiony w 8.10.1 na ciemnym tle.

## 8.9.1 — Główny akcent błękitny (2026-11-13, PR do scalenia po „Scal”)

- Na polecenie właściciela główny kolor akcentu zmienia się z różowego `#F4288B` na błękitny `#28A6F4` (gradient `#45B8FF` → `#1A90D9`): aktywne przyciski menu, przełącznik języka, pinezki mapy, ramki i cienie, `--accent` Warszawy, `--amber` Atlasu, logo i ikona (`icon.svg`, `tools/build_logo.py`).
- Tekst na błękitnych przyciskach (aktywne menu, `.btn.accent`) jest teraz ciemnogranatowy `#061938` zamiast białego, żeby zachować kontrast. Szyna nad dolnym menu: błękitny → jasny błękit → żółty.
- Cache: `i-was-here-v8-9-1-20261113`; `APP_VERSION` kopii JSON 8.9.1. Testy jak w 8.9.0 (sync_database bez diffu, test_bundle, test_atlas, `node --check`, test_browser.js, test_dwarfs.js) przeszły w Chromium (iPhone 13). Nie testowano na fizycznym iPhonie; PNG ikon przerenderuje workflow `sync-icons.yml`.

## 8.9.0 — Motyw „kulki na torze” (2026-11-13, PR do scalenia po „Scal”)

- Na polecenie właściciela cała aplikacja (Atlas, przewodniki regionów, Warszawa) zmienia kolorystykę z granatu/bursztynu/oliwki/kremu na niebieski motyw z makiety „kulki na torze”: głęboki granat `#0C2C59`, niebieski ląd, różowe akcenty `#F4288B`, żółte `#FFD84A`, morski `#3FA396` dla sukcesu, jasnoniebieskie tła zamiast kremu.
- Kolory przeliczono skryptem we wszystkich plikach CSS/JS/SVG, `index.html`, `atlas.html`, `region.html`, `manifest.webmanifest`, `data/szlaki.json` i `tools/build_logo.py`; jasność każdego koloru została zachowana, więc kontrasty są takie jak wcześniej. Raster `assets/poland-relief.webp` przekolorowano na niebieski (geometria i cieniowanie bez zmian).
- Nowy arkusz `assets/theme-marbles.css` (ładowany jako ostatni): aktywne przyciski menu jako różowe „kulki” z połyskiem, różowo-żółta szyna nad dolnym menu, żółta obwódka mapki Polski w nagłówku, `--accent` Warszawy na różowy.
- Bez zmian: logo (pinezka i znaczek mapy mają teraz niebieskie barwy), układ, funkcje, dane. Eksport Excel zachowuje dotychczasowe kolory arkuszy.
- Cache: `i-was-here-v8-9-0-20261113`. `APP_VERSION` kopii JSON: 8.9.0. Testy: sync_database (bez diffu), test_bundle, test_atlas, `node --check`, pełny test_browser.js i test_dwarfs.js przeszły w Chromium (emulacja iPhone 13). Nie testowano na fizycznym iPhonie.

## 8.8.0 — Wrocław: krasnale (2026-11-09, PR #23, przygotowano do scalenia po zgodzie właściciela)

- 769 lokalizacji OSM z miejskiej mapy `https://mobile.wroclaw.pl/krasnale.geojson`, stan danych 2026-08-11, pobrano 2026-11-09. Licencja ODbL; to nie jest pełny ani zweryfikowany na miejscu rejestr.
- Osobny katalog `data/wroclaw-krasnale.json`, dołączany przez `tools/sync_database.py` do plików regionu, lekkiej bazy Atlasu i indeksu. 213 dotychczasowych atrakcji z długimi historiami pozostaje oddzielną redakcyjną kolekcją; krasnale mają krótkie opisy PL/EN oparte wyłącznie na tagach OSM, z autorem/datą, gdy dostępne, i ostrzeżeniami o dostępie. Razem 982 punkty regionalne.
- Wrocław: włączana warstwa krasnali, filtr kategorii, ukrywanie znalezionych, piny Canvas (zielone po zdobyciu), lista po 60 wpisów, szczegóły, dojazd, ulubione, dziennik i dodawanie do planów. Miejsca z ograniczonym dostępem nie trafiają do automatycznego planu.
- Pieczątki każdego krasnala oraz progi 1/5/10/25/50/100/250/769, PL/EN; wspólny zapis `iwh_region_visited`, odznaki wyliczane bez osobnego stanu. Odznaki są też w Excelu; pieczątki i plany przechodzą przez istniejący eksport/import Excel i JSON.
- Walidacja: synchronizacja danych, test_bundle.py, test_atlas.py, kontrola składni JS, pełny test_browser.js i test_dwarfs.js przeszły w Chromium (emulacja iPhone 13).
- Cache PWA `i-was-here-v8-8-0-20261109`; nowe testy `tools/test_dwarfs.js` w CI. Nie testowano na fizycznym iPhonie.
- Aktualizacja danych: pobierz GeoJSON z powyższego adresu, uruchom `python tools/import_wroclaw_dwarfs.py <plik.geojson>`, potem `python tools/sync_database.py`. Importer nie pobiera zdjęć ani nie kopiuje cudzych opisów.
- Nie wdrożono jeszcze pełnego przewodnika miejskiego Wrocławia na wzór Warszawy ani dodatkowych zwykłych atrakcji — ten PR obejmuje zamówioną kolekcję krasnali.


## 8.7.1 — 2026-11-09 — linki do Atlasu (PR #24, scalone)
- Na polecenie właściciela mała mapka Polski jest pierwszym elementem nagłówka, skrajnie po lewej; logo stoi obok niej. Oba są linkami do całej mapy Atlasu, z zachowaniem języka. W samym Atlasie oba zamykają zakładki i wracają do widoku całej Polski bez przeładowania.
- Na wąskich ekranach nazwa przy logo przewodnika jest ukryta, aby mapka, logo i przyciski nie zachodziły na siebie. Logo pozostaje dostępne z klawiatury i ma etykietę PL/EN.
- Testy: synchronizacja bazy, test_bundle.py, test_atlas.py, kontrola składni i pełny test_browser.js przeszły w Chromium (emulacja iPhone 13). Sprawdzono kliknięcie logo z zakładki Pieczątek oraz mapkę po lewej w Warszawie.
- Cache: `i-was-here-v8-7-1-20261109`. Poprawka oparta na main 8.7.0; niezależna od oczekującego PR #23 z krasnalami. Nie testowano na fizycznym iPhonie.

Historia zmian odtworzona z `git log` gałęzi `main` i Pull Requestów #1–#9.
Najnowsze na górze. Daty w formacie RRRR-MM-DD. Numery wersji są zgodne z plikami
dokumentacji (`ATLAS_*.md`, `REGIONY_*.md`) i kluczem cache w `service-worker.js`.

Zasada: każda zmiana scalana do `main` dopisuje tu wpis (wersja, data, PR, co się zmieniło,
znane ograniczenia). Aktualny klucz cache PWA: `i-was-here-v8-7-0-20261108`.

---

## 8.7.0 — 2026-11-08 — PR #22 (scalone)
- **Moje dane — Excel** (Profil w Atlasie, `assets/user-data.js`, `window.IWH_DATA`), prośba właściciela:
  - plik `.xlsx` powstaje w przeglądarce, bez bibliotek i bez serwera (własny ZIP, kompresja `CompressionStream`; ok. 120 KB);
  - arkusze: **Start** (instrukcja, podsumowanie), **Plany** (podróże i plany dnia: wiersz = miejsce; listy rozwijane z miejscami, rodzajem planu i trybem; formuły uzupełniają typ, województwo i współrzędne), **Pieczątki**, **Odznaki** (postęp miast, Warszawy i 16 województw z formuł), **Dziennik** (notatki), **Mapa** (wykres-mapa: granica Polski i województw z Natural Earth, 14 miast, zaplanowane miejsca z numerami i pieczątki — odświeża się po dopisaniu wierszy w Excelu), **Miejsca** (katalog 580 pozycji dla list) i ukryty `_mapa`;
  - PL i EN (nazwy arkuszy, nagłówki, typy); import rozpoznaje oba języki;
  - **Wyślij Excel e-mailem:** arkusz Udostępnij z plikiem (iPhone: Poczta z załącznikiem), zapasowo pobranie + `mailto:`; opcjonalny e-mail użytkownika zapisany tylko lokalnie (`iwh_profile`). Aplikacja nie wysyła poczty sama — nie ma serwera;
  - **Pełna kopia `.json`** z plikami zdjęć dziennika (base64);
  - **Wczytaj dane z pliku** (`.xlsx` lub `.json`) z podglądem: „Scal” (domyślnie: dodaje nowe plany, brakujące miejsca, pieczątki, notatki i zdjęcia do limitu 5) albo „Zaktualizuj plany z pliku” (plany o tych samych nazwach przyjmują wersję z pliku). Nic nie jest usuwane; nieznane miejsca są wypisane jako pominięte wiersze;
  - plany przyjmują atrakcje Warszawy (`{t:'waw',id,name,lat,lon}`, ROADMAP B3 w wersji podstawowej).
- **Mapa regionu offline:** Leaflet 1.9.4 lokalnie w `assets/vendor/leaflet/` (licencja BSD-2) zamiast unpkg — także w przewodniku Warszawy; komunikat PL/EN „Brak podkładu mapy (offline)”, gdy brak kafelków OSM.
- **Baza danych, etap 1 (BAZA_DANYCH.md §4):** `sync_database.py` generuje lekkie `data/regiony-lite.js` (Atlas, 69 KB zamiast 134 KB, bez opisów) i `data/regiony/<województwo>.json` (pełne dane); `assets/region-loader.js` pobiera plik otwartego województwa (zapasowo pełny `data/regiony.js`). Wszystkie pliki w cache PWA i w kontroli CI.
- **Widok całej Polski na telefonie** zaczyna się pod przyciskami mapy (warstwy, +, −): Gdańsk i Olsztyn nie są zasłonięte; widok województwa bez zmian.
- **Wydajność:** `setTransform` najpierw czyta układ (jedno przeliczenie zamiast trzech), trzyma listy węzłów i przepisuje znaczki tylko przy zmianie skali: ok. 75 → 39 ms na przerysowanie (iPhone 13, CPU ×4).
- **Porządki:** `assets/poland-explorer.js` → `assets/trips-ics.js`; `data/SCHEMA.md` i `PLAN_ROZWOJU.md` oznaczone jako archiwalne.
- Testy przeglądarkowe: 94 kontrole (+11: Excel PL/EN, kopia JSON, import scal/aktualizuj, pliki województw, Leaflet lokalny, komunikat offline). Cache `i-was-here-v8-7-0-20261108`.

## 8.6.5 — 2026-11-08 — PR #21 (scalone 9e028c5)
- **Naprawa: pinezki miast odjeżdżały od mapy przy przybliżaniu.** `.city-dot` miał w `assets/atlas.css` `transform-box: fill-box; transform-origin: center`, więc skala pinezki (stały rozmiar na ekranie, `scale(1/zoom)`) była liczona wokół środka całej grupy (pinezka + znaczek + podpis), a nie wokół czubka pinezki. Czubek był ok. 19 px od miasta w widoku kraju i ok. 72 px po przybliżeniu (emulacja iPhone 13). Teraz `transform-box: view-box; transform-origin: 0 0` — odchyłka 0 px przy każdym powiększeniu, także w widoku województwa.
- Nowa kontrola w teście przeglądarkowym (83): czubek każdej pinezki leży na współrzędnych miasta przed i po przybliżeniu (bez poprawki test pokazuje 5,5 / 65,5 px).
- Cache `i-was-here-v8-6-5-20261108`.

## 8.6.4 — 2026-11-08 — PR #19 (scalone e00884e)
- **Płynna mapa Atlasu** przy przesuwaniu, pinch-zoomie, kółku myszy i animacji przelotu do województwa:
  - w trakcie gestu przesuwana i skalowana jest gotowa warstwa (`.atlas-map`, transformacja CSS na GPU), bez przerysowania tysięcy ścieżek, filtrów, znaczków i podpisów;
  - pełny rysunek powstaje raz — po puszczeniu palca, po zatrzymaniu palców na ok. 0,25 s albo przy bardzo dużej zmianie skali;
  - transformacja jest na kontenerze, nie na `<svg>`, bo granice i rzeki mają `vector-effect: non-scaling-stroke` (zmiana transformacji samego `<svg>` wymuszała ich przerysowanie w każdej klatce);
  - pomiar (emulacja iPhone 13, procesor ×4 wolniejszy): przesuwanie 83 → 17 ms/klatkę (60 kl./s), pinch 272 → 21 ms/klatkę; obraz po puszczeniu palca pokrywa się z podglądem co do piksela.
- Cache `i-was-here-v8-6-4-20261108`; nowa kontrola w teście przeglądarkowym.

## 8.6.1–8.6.3 — 2026-11-08 — PR #18 (scalone b503643)
- **8.6.3 — historie wszystkich 184 atrakcji Warszawy** (≥10 zdań PL i EN) w `data/warszawa-historia/*.json` z mapą `index.json` generowaną przez `sync_database.py`; przewodnik Warszawy wczytuje je na żądanie w „Historii miejsca” (krótkie `story` zostaje jako zapas). Przy mniej znanych parkach i skwerach opisujemy historię dzielnicy i kontekst, bez zgadywania szczegółów; ostatnie zdania części tekstów uzupełniono danymi z bazy (dzielnica, szacowany czas pobytu). Cache `i-was-here-v8-6-3-20261108`, 81 kontroli w teście przeglądarkowym.
- **Historie dla wszystkich województw:** każde z 213 miejsc regionalnych ma historię ≥10 zdań PL i EN (16 plików `data/historia/<region>.json`). `sync_database.py` wymaga teraz historii dla każdego nowego miejsca.
- **Plany zwiedzania dla 16 województw** w Odkrywaj: nowy motyw „Plany województw” (ilustracja mapy z pinezką), 8–12 przystanków w kolejności geograficznej, wstęp PL/EN, link „Przewodnik województwa” (46 szlaków, 15 motywów).
- **Podpis autora „Made by Tomasz Kmiecik”** (prośba właściciela): Profil w Atlasie, stopki przewodników regionów i Warszawy, `<meta name="author">`, README.
- Wszystkie 16 plików historii w cache PWA (ok. 0,5 MB), cache `i-was-here-v8-6-2-20261108`; testy przeglądarkowe: 80 kontroli.
- **Historie ≥10 zdań PL/EN** dla kolejnych 65 miejsc: całe Pomorskie (13), Dolnośląskie (12) i Świętokrzyskie (40). Razem 95 z 213 miejsc regionalnych.
- **Baza danych, etap 1 (`BAZA_DANYCH.md`):** `sync_database.py` generuje lekki indeks `data/index/places.json` (397 obiektów: 213 w regionach + 184 w Warszawie, pole rodzaju `k`, flaga historii `h`).
  Pieczątki pobierają go na żądanie, gdy strona nie ma pełnej bazy: w Warszawie można teraz szukać i odblokowywać miejsca z regionów, a w Atlasie i regionach — atrakcje Warszawy (wcześniej był tylko link do drugiej strony).
- Właściciel zaakceptował motywy i ilustracje Odkrywaj, etap 1 bazy danych oraz kolejność województw (Pomorskie, Dolnośląskie, Świętokrzyskie).
- Cache `i-was-here-v8-6-1-20261108`.

## 8.6 — 2026-11-08 — PR #17 (scalone 71aeaed)
- **Odkrywaj = szlaki tematyczne** (`assets/explore-themes.js`, `.css`, dane `data/szlaki.json`):
  - 14 motywów z ilustrowanymi, wektorowymi kafelkami w stylu logo (kolor motywu, złota ramka): Historia i królowie, Zamki i rycerze, Baśnie i legendy, Czarownice, diabły i duchy, II wojna światowa i pamięć, Nauka i Kopernik, Technika i przemysł, Podziemia i jaskinie, Dzika przyroda, Wiele kultur i wyznań, Skarby UNESCO, Pałace i ogrody, Morze i latarnie, Dinozaury i rodzinne przygody;
  - 30 szlaków (m.in. Szlak Orlich Gniazd, Łysa Góra — sabat czarownic, Duchy i diabeł Boruta, Wrzesień 1939, Szlak Kopernikowski, Szlak Piastowski, Szlak Zabytków Techniki);
  - każdy szlak: wstęp PL/EN, przystanki z notatkami, dystans i czas (szacunek), „Zapisz jako podróż”, „Utwórz plan dnia”, trasa w Google Maps, głęboki link `atlas.html?tab=explore&route=<id>`.
- **Rozszerzona historia miejsc** (≥10 zdań PL i EN, `data/historia/<region>.json`, wczytywane dynamicznie w szczegółach miejsca, czytane też przez lektora): 30 miejsc — całe Małopolskie i Śląskie. Legendy oznaczone jako legendy, status „redakcyjne”.
- **6 nowych zamków Szlaku Orlich Gniazd** z pozycjami z OSM: Pieskowa Skała, Rabsztyn, Olsztyn k. Częstochowy, Mirów, Bobolice, Smoleń (213 miejsc regionalnych). Wikipedia PL z tagów OSM; Bobolice bez potwierdzonego artykułu (wyszukiwanie).
- W szczegółach miejsca regionu: „Na szlakach tematycznych” z linkami do szlaków.
- **Propozycja bazy danych** dla setek obiektów, zdjęć i restauracji: `BAZA_DANYCH.md` (etap 1 static-first w repozytorium, etap 2 PostgreSQL/PostGIS w Supabase z nocnym eksportem — decyzja właściciela).
- `sync_database.py` waliduje historie (≥10 zdań) i szlaki; testy przeglądarkowe +7 kontroli; cache `i-was-here-v8-6-0-20261108`.

## 8.5.3 — 2026-11-07 — PR #16 (scalone 62cc8af, zawiera #15) — 2026-11-07 — gałąź `claude/fab-inline-stamps` (zawiera dokumentację przekazania)
- **Mapka Polski w jednej linii z logo:** środkowy element nagłówka (logo · mapka · przyciski), już nie opuszczona pod
  nagłówkiem. Zawsze widoczna, zawsze prowadzi do pełnej mapy Polski. Na ekranach ≤370 px napis logo ukryty (zostaje pinezka).
- **„✣ Zdobądź pieczątkę” w szczegółach atrakcji** (regiony jak w Warszawie, pomarańczowy przycisk) zamiast „Notatki i zdjęcia”;
  „📝 Notatki i zdjęcia” pojawia się dopiero po zdobyciu pieczątki, także jako 📝 przy zdobytych pieczątkach w Pieczątkach.
- Cache `i-was-here-v8-5-3-20261107`; testy dostosowane.

## Dokumentacja przekazania — 2026-11-07 — PR #15 (scalone w 62cc8af)
- Pełna aktualizacja `CLAUDE.md`, `PROJECT_STATUS.md`, `ROADMAP.md`, `CHANGELOG.md` oraz nowy rejestr ustaleń
  `DECYZJE_PROJEKTOWE.md` (interfejs, mapa, kolorystyka, logo, nawigacja, PL/EN, plany) — przed wyczyszczeniem
  kontekstu sesji. Bez zmian w kodzie aplikacji.

## 8.5 — 2026-11-07 — PR #14 (gałąź `claude/stamps`, scalone 76d6aae)
- **Znaczki pocztowe na mapie** (wybrany styl 5): 14 miast jako ząbkowane znaczki z jednobarwnym rytowanym rysunkiem
  i nazwą miasta; odwiedzone miasto ma stempel „✓”. Widoczne na mapie (także po wejściu w województwo), w karcie miasta,
  w nagłówku przewodnika regionu i w Pieczątkach.
- **„Paszport” → „Pieczątki”** w menu, oknach i opisach (PL/EN: Pieczątki/Stamps). Nowe Pieczątki: klikalne liczniki
  (miasta, miejsca w regionach, Warszawa, dziennik) przewijają do listy; 14 znaczków miast z przyciskiem „Byłem tu”
  (odblokuj/odznacz); wyszukiwarka miejsc w regionach i atrakcji Warszawy z „Byłem tu”; dziennik ze zdjęciami.
- **Punkt na mapie regionu → plan:** w szczegółach miejsca przyciski „🗓️ Do planu dnia” i „🧳 Do podróży” (plany Atlasu).
- **Podróż → plan dnia:** w Planach przycisk „🗓️ Dodaj do planu dnia” tworzy plan dnia z pozycji podróży.
- **Logo i mapka (jak wcześniej):** w lewym górnym rogu logo = pinezka z pejzażem po lewej stronie napisu „PLACES & MEMORIES /
  I WAS HERE”. Zielona **mapka Polski** to osobny, pływający przycisk na środku u góry (tuż pod nagłówkiem): zawsze
  widoczna — przy przewijaniu, nad zakładkami i oknami — i zawsze prowadzi do pełnej mapy Polski (w Atlasie bez
  przeładowania). Samo logo nie jest już linkiem (bez dwóch przycisków do tego samego).
- **Porządki (duplikaty i nieużywane elementy):** usunięty dawny przycisk „Polska” w rogu mapy (zastępuje go pływająca mapka u góry); z Profilu usunięte
  wybór języka i stylu mapy (są w nagłówku i w panelu Warstwy); „Odkrywaj” w Atlasie otwiera wyszukiwarkę zamiast
  dublować listę miast i województw z paska; usunięte nieużywane pliki `brand-atlas.svg`, `brand-mark-flag.svg`,
  `brand-pin.svg`, `logo-en.svg`. Dane użytkownika bez zmian. Cache `i-was-here-v8-5-2-20261107`.

## 8.4 — 2026-11-07 — PR #13 (gałąź `claude/brand-nav-passport`, scalone ed7fc79)
- **Nowe logo (wariant właściciela):** zielony kafelek ze złotą ramką, Polska z pejzażem, białą trasą i pomarańczową pinezką —
  wektorowy `assets/brand-mark.svg` z `tools/build_logo.py` (kontur Natural Earth). Ten sam znak jako ikona PWA (`icon.svg`,
  `icon-180.png`, `icon-512.png`). Pinezka z pejzażem `assets/brand-pin-landscape.svg` = godło Paszportu odkrywcy.
  Poprzednie logo zachowane jako `assets/brand-mark-flag.svg`.
- **Logo zawsze widoczne** w lewym górnym rogu każdej strony; kliknięcie pokazuje **całą mapę Polski** (w Atlasie bez
  przeładowania: zamyka kartę i zakładki; z regionu i Warszawy — Atlas z całym krajem).
- **Jedno dolne menu wszędzie** (`assets/app-nav.js` + `.css`): Mapa · Odkrywaj · Plany · Paszport · Profil — te same ikony,
  kolejność i podpisy PL/EN w Atlasie, przewodnikach regionów i Warszawie. Atlas: nowa zakładka „Odkrywaj” (miasta i województwa),
  „Plany” łączą plany podróży i plany dnia (przełącznik), `atlas.html?tab=profile|passport|plans|explore`.
  Region/Warszawa: Mapa → Atlas (to samo województwo), Odkrywaj → wybór atrakcji, Plany → plan dnia, Paszport → okno paszportu,
  Profil → profil w Atlasie. W Warszawie „Jedzenie” przeniesione do nagłówka (w miejsce przycisku Paszportu).
- **Paszport odkrywcy** bardziej widoczny: wspólne okno (pieczątki Warszawy, regionów, odwiedzone miasta, dziennik ze zdjęciami),
  karta paszportu na górze Profilu, zakładka „Paszport” w Atlasie; w szczegółach atrakcji przycisk „📔 Paszport: notatki i zdjęcia”.
- **Malowane motywy miast** (`assets/atlas-illustrated.js`): 14 osobnych, stylizowanych akwarelowo ilustracji (Pałac Kultury, Wawel,
  Żuraw, ratusze, Spodek, pałace i zamki) — bez filtrów SVG (płynny zoom). Widoczne na mapie, w karcie miasta i w nagłówku
  przewodnika regionu (Lubuskie i Opolskie bez motywu — brak miasta Atlasu).
- Cache `i-was-here-v8-4-20261107`; testy statyczne i przeglądarkowe dla menu, logo, paszportu.

## 8.3.1 — 2026-11-07 — PR #12 (gałąź `claude/new-logo`, scalone b56976b)
- **Nowe logo właściciela** w lewym górnym rogu Atlasu, Warszawy i przewodników regionów: Polska w barwach biało-czerwonych
  z pinezką z górskim pejzażem — **wektorowy** `assets/brand-mark.svg` (≈10 KB) budowany przez `tools/build_logo.py`
  na podstawie logo właściciela: kontur Polski z Natural Earth (ten sam co w Atlasie), bez białej poświaty wokół konturu.
  Napis „PLACES & MEMORIES / I WAS HERE” zostaje tekstem HTML (ostry na iPhonie); w Atlasie ułożony jak w logo.
  Poprzedni znak `assets/brand-atlas.svg` zostaje w repozytorium (nieużywany). Ikony PWA bez zmian.
- Cache `i-was-here-v8-3-1-20261107`.

## 8.3 — 2026-11-07 — PR #11 (gałąź `claude/guide-wiki-passport`, scalone 4688a13; zawiera PR #10)
- **Jedno logo z mapą:** nowy znak `assets/brand-atlas.svg` — pinezka I Was Here wbita w sylwetkę Polski (w miejscu
  Warszawy) jako jeden symbol w lewym górnym rogu Atlasu, Warszawy i przewodników regionów; osobna ikonka mapy usunięta.
  Logo nadal zawsze wraca do Atlasu w tym samym języku.
- **„Więcej informacji o miejscu — Wikipedia”** przy opisie każdej atrakcji (regiony i Warszawa), PL i EN.
  Artykuł tylko wtedy, gdy potwierdzony: tag `wikidata` obiektu w OpenStreetMap + tytuły z Wikidata
  (`tools/wiki_links.py`, pole `wiki` w danych). W pozostałych przypadkach uczciwy link „szukaj w Wikipedii”.
  Wynik: 110/207 miejsc regionalnych i 69/184 atrakcji Warszawy z potwierdzonym artykułem; 9 niedokładnych dopasowań
  (np. „Stare Miasto” → ratusz) odrzuconych ręcznie. Współrzędne bez zmian.
- **Kolejność:** wybór rodzajów atrakcji (ikonki kategorii) jest teraz *przed* mapą — w przewodniku regionu
  („Co pokazać na mapie?”) i w Warszawie („Co Cię interesuje?”).
- **Wycieczka piesza:** tryb „Pieszo” w planie dnia przewodnika regionu (domyślny, gdy wchodzimy z miasta/miejscowości;
  tempo 4,5 km/h, miejsca do ~6 km, Google Maps pieszo) i w „Moim planie dnia” w Atlasie. Warszawa — bez zmian (tryb był).
- **Dziennik podróży w paszporcie:** notatki i do 5 zdjęć z każdego miejsca, także wcześniej zrobionych
  (wybór z biblioteki zdjęć iPhone'a). Zdjęcia zmniejszane na urządzeniu (JPEG ≤1600 px), zapis wyłącznie lokalnie w IndexedDB
  `iwh_journal` — nic nie jest wysyłane. Dostęp: szczegóły atrakcji (region, Warszawa), paszport Warszawy (📝 przy pieczątce),
  Atlas → Wspomnienia (lista wpisów z miniaturą). Moduł `assets/place-extras.js` + `.css`.
- i18n Warszawy pomija elementy `data-i18n-skip` (dwujęzyczne bloki renderowane przez moduł).
- Testy: statyczne (`test_atlas.py`, walidacja `wiki` w `sync_database.py`) i przeglądarkowe (filtry przed mapą, tryb pieszy,
  Wikipedia PL/EN, dziennik z limitem 5 zdjęć i zapisem w IndexedDB, Wspomnienia). Cache `i-was-here-v8-3-20261107`.

## Dokumentacja długoterminowa — 2026-11-07 — PR #10 (gałąź `claude/project-docs`, scalone razem z #11)
- Dodano `PROJECT_STATUS.md`, `ROADMAP.md`, `CHANGELOG.md`; rozszerzono `CLAUDE.md`
  o procedurę startu sesji, indeks dokumentów, komendy, środowisko i potoki danych.
- Bez zmian w kodzie aplikacji.

## 8.2 — 2026-11-07 — PR #9 (zawiera #8)
- **Kielce** jako 14. miasto Atlasu (pin, karta miasta, skrót w manifeście „Świętokrzyskie”).
- Przewodnik świętokrzyski: 14 miejsc w Kielcach (łącznie 207 miejsc regionalnych).
- **Weryfikacja współrzędnych w OpenStreetMap** (`tools/verify_coordinates.py`, Nominatim):
  166 z 207 miejsc ma `coordinateStatus: "osm"` + identyfikator OSM; reszta pozostaje
  `orientacyjne`. Dopasowanie po rdzeniu nazwy, to samo województwo, ≤12 km, lista KEEP
  (obiekty powierzchniowe — punkt nie jest przesuwany do centroidu), OVERRIDES nazw OSM.
- Atrybucja © OpenStreetMap contributors (ODbL) w przewodniku regionu.
- Naprawiono zdublowane identyfikatory (`la-zamek`→`lc-zamek`, `go-zamek`→`gl-zamek`).
- Cache `i-was-here-v8-2-20261107`.

## 8.0 / 8.1 — 2026-11-07 — PR #7
- Przewodniki **wszystkich 16 województw** (`data/regiony.json`, 198 miejsc w 8.0/8.1).
- Każde z miast Atlasu otwiera swoje atrakcje w przewodniku województwa
  (`region.html?region=…&town=…`); tylko Warszawa ma pełny przewodnik miejski.
- Szczegóły: `REGIONY_8_0.md`.

## 7.0 — 2026-11-07 — PR #6 (zawiera #5)
- Nowy domyślny styl **„Atlas”** (premium kartograficzny): granatowy Bałtyk, oliwkowy ląd,
  prawdziwy relief (Terrain Tiles → `assets/poland-relief.webp`), bursztynowe piny.
- Dawny jasny atlas ilustrowany pozostaje jako styl **„Jasny/Light”**; dodatkowo Noc i Teren.
- Geografia generowana skryptem `tools/build_geography.py` z Natural Earth 1:10m.
- Warstwy (granice, nazwy, relief, miejscowości, ilustracje) zapisywane w `iwh_layers`.
- Dolne zakładki: Mapa, Plan podróży, Mój plan dnia, Wspomnienia, Profil
  (`assets/atlas-plans.js`; `iwh_trips`, `iwh_days`, `iwh_visited`).
- Stałe piny niezależne od zoomu, kolizje etykiet, przycisk „Polska/Poland” z animacją powrotu.
- Test przeglądarkowy `tools/test_browser.js` (Playwright) dołączony do CI.
- Szczegóły: `ATLAS_7_0.md`.

## 6.0 — 2026-11-07 — PR #6 (część #5)
- Województwa: wybór przybliża, obrysowuje i pokazuje miejscowości z miejscami.
- Pierwszy przewodnik regionu (`region.html`, `assets/region.js`, `assets/region.css`) i baza
  świętokrzyska; Mazowieckie z Sierpcem (Muzeum Wsi Mazowieckiej). Szczegóły: `REGIONY_6_0.md`.

## 5.2 / 5.3 — 2026-11-07 — PR #4 (zawiera #3)
- 5.3 — poprawki z raportu technicznego: offline uruchamiany z Atlasu, uczciwe EN
  („English description not available yet” zamiast mieszanki PL), pinch-zoom, widoczny fokus.
- 5.2 — Warszawa: logo z mapą Polski w lewym górnym rogu jako stały powrót do Atlasu,
  nagłówek zawsze widoczny (zastąpił pływającą ikonę mapy).

## 5.1 / 5.1b — 2026-11-07 — PR #2 (zawiera #1)
- Jeden przełącznik języka **PL | EN** (usunięto zdublowane przyciski języka w Warszawie).
- Podpisane ikony, logo jako powrót do Atlasu, bez zdublowanej mini-mapy Polski.

## 5.0 — 2026-11-07 — commity na `main` (ChatGPT / właściciel)
- Nowa marka **I Was Here — Places & Memories** (dawniej „Tu Byłem — Miejsca i Wspomnienia”),
  logo-znacznik, ikony PWA generowane `tools/render_icons.py` + workflow `sync-icons.yml`.
- Ilustracyjny jasny Atlas (koncepcja nr 1), 16 województw i rzeki z Natural Earth,
  13 dokładnie umieszczonych miast. Instrukcje współpracy AI w `CLAUDE.md`.
- Szczegóły: `ATLAS_5_0.md`.

## 4.0 — 2026-11-06 — commity na `main`
- Wektorowy **Atlas Polski 13 miast**: style, zoom, PL/EN, układ dla iPhone'a.
- Nawigacja Warszawa ⇄ Polska, pływająca mini-mapa, PWA otwiera Atlas (skróty Warszawa/Polska).
- Pełne PL/EN w przewodniku Warszawy (`assets/i18n4.js`), synteza mowy w wybranym języku.
- Testy regresji `tools/test_atlas.py`. Szczegóły: `ATLAS_4_0.md`.

## 3.x — 2026-11-06
- Rebranding „Tu Byłem — Miejsca i Wspomnienia”, ekran Polski i pełnoekranowy eksplorator.
- Biblioteka zapisanych tras i eksport do Kalendarza Apple (.ics) (`assets/poland-explorer.js`).
- README 3.0: ograniczenia Google/WTP/AI; model danych Warszawy (`INTEGRACJE_3_0.md`):
  184 atrakcje, 18 dzielnic, 36 lokali, ocena redakcyjna 1–5 (nie Google).

## Wcześniej
- „Odkryj Warszawę” — pierwotny przewodnik po Warszawie i wizja produktu (`PLAN_ROZWOJU.md`, historyczne).
