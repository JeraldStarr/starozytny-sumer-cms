# Starożytny Sumer — CMS

Wymagany Node.js 24 (`nvm install && nvm use`).

```sh
npm ci
cp .env.example .env
# Zastąp GENERATE_RANDOM_SECRET niezależnymi losowymi sekretami.
npm run dev
```

Panel: http://localhost:1337/admin — utwórz własne konto administratora przy pierwszym wejściu.
GraphQL: http://localhost:1337/graphql.

Lokalna SQLite jest w `.tmp/data.db` i nie trafia do Git. Zapisuj jej kopie razem z `public/uploads`.
`SEED_UR=true` jednorazowo importuje Ur, jeśli artykuł nie istnieje, i lokalnie udostępnia odczyt artykułów roli Public. Nie nadpisuje edycji. W produkcji ten mechanizm jest wyłączony; skonfiguruj token tylko do odczytu i wyłącz anonimowy dostęp, jeśli nie jest potrzebny.

Artykuł ma pola title, path (pełny dawny URL), description, bodyHtml (edytor CKEditor 5) i breadcrumbs (powtarzalne pozycje nawigacji).

Produkcja: `npm run build`, potem `npm start`. PostgreSQL: DATABASE_CLIENT=postgres oraz DATABASE_HOST, DATABASE_PORT, DATABASE_NAME, DATABASE_USERNAME, DATABASE_PASSWORD, DATABASE_SSL. Nigdy nie commituj .env ani bazy.

## Uruchomienie w przygotowanym środowisku

W tym katalogu wykonaj `./run-local.sh`. Dołączona, ignorowana przez Git kopia Node.js 24 znajduje się w `.runtime/`. Po sklonowaniu repozytorium na innym komputerze zainstaluj Node.js 24 i użyj `npm ci` oraz `npm run dev`.

## Edycja wizualna

Pole `bodyHtml` korzysta z CKEditor 5 (lokalna integracja `@_sh/strapi-plugin-ckeditor`, konfiguracja w `src/admin/app.js`). HTML jest formatem zapisu; autor używa paska formatowania. Są dostępne nagłówki, pogrubienie, kursywa, podkreślenie, linki, listy, cytaty, tabele, separator i biblioteka mediów. Po wybraniu obrazu można edytować podpis, tekst alternatywny i ustawienie. Wbudowane style CKEditora mogą normalizować znaczniki; przed migracją wykonano kopię SQLite w ignorowanym `.backups/`. Podgląd edytora nie jest wierną kopią całego layoutu strony.

Integracja używa otwartoźródłowego CKEditora z konfiguracją `licenseKey: 'GPL'`, bez klucza trial, zewnętrznego CDN i funkcji premium. Przy dystrybucji edytora obowiązują warunki licencji CKEditora; samej instalacji nie towarzyszy abonament.

`breadcrumbs` to lista: `label` (nazwa) i `href` (opcjonalny lokalny adres). Ostatnia pozycja zwykle nie ma adresu. Dawne pole `breadcrumbsHtml` pozostaje ukryte jako zgodność z istniejącymi publikacjami. Przy starcie brakująca lista jest uzupełniana wyłącznie w wersji roboczej; nic nie publikuje się automatycznie. Pierwsza publikacja udostępni nową listę frontendowi. Migracja nie nadpisuje istniejącej listy ani treści artykułu.

Ilustracje starego Ur są skopiowane do `public/grafika` na potrzeby podglądu CMS. Nowe obrazy wybieraj z biblioteki mediów. Na produkcji skonfiguruj publiczny adres mediów po stronie Nuxta (`NUXT_STRAPI_MEDIA_URL`).

Po instalacji pluginu i zmianie konfiguracji panelu zatrzymaj własny `npm run dev`, wykonaj `npm run build` i uruchom ponownie `npm run dev`.

## Weryfikacja migracji

`npm test` sprawdza import nawigacji i ochronę istniejących wersji roboczych. Sprawdzono również oba buildy produkcyjne, zachowanie tekstu, klas CSS, 11 obrazów, 9 podpisów i 37 linków Ur podczas przejścia przez edytor w Firefoxie oraz publikację na osobnej bazie bez przebudowy Nuxta.

Podgląd CKEditora używa `src/admin/editor-styles.js`: ilustracje i podpisy są pełnymi blokami, a panele informacyjne nie opływają tekstu. Reguły dotyczą wyłącznie edytora i nie zmieniają HTML ani stylów Nuxta. Sprawdzono układ przy szerokościach okna 1280 i 640 px oraz niezmienność wyniku `editor.getData()` po zastosowaniu stylów.

## Strona główna i formatowanie nowego tekstu

Artykuł „Starożytny Sumer - Strona o cywilizacji Sumerów” ma ścieżkę `/`. `SEED_HOME=true` importuje go lokalnie tylko wtedy, gdy nie istnieje; nie nadpisuje edycji ani szkiców. Import obejmuje całą dotychczasową treść strony głównej, a względne linki są zamienione na adresy od korzenia witryny.

W CKEditorze wybierz akapit, otwórz „Style” i wybierz „Wstęp artykułu” — edytor doda klasę `wstep` bez wpisywania HTML. „Źródła i daty” przypisuje klasę `daty_zrodla`. Ponowne wybranie aktywnego stylu usuwa go z akapitu. Nagłówki wybieraj z listy nagłówków. Definicje są w `src/admin/article-style-definitions.json`; wygląd w CMS jest podglądem, a wygląd opublikowanej treści określa CSS Nuxta.
