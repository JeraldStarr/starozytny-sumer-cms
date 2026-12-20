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

## Menu główne

Menu edytuj w panelu Strapi w **Menedżer treści → Typy pojedyncze → Menu główne**. Dodawaj pozycje w polu `items`, a podmenu w polu `children`. Kolejność na stronie odpowiada kolejności w panelu. Menu obsługuje cztery poziomy, ścieżki lokalne zaczynające się od `/` i pełne adresy HTTP lub HTTPS.

Przy pierwszym uruchomieniu z nowym modelem Strapi tworzy i publikuje menu z pliku `seed/main-menu.json`. Kolejne uruchomienia zachowują istniejący dokument. Po edycji opublikuj menu. Zmiany będą widoczne po odświeżeniu strony.

## Uruchomienie w przygotowanym środowisku

W tym katalogu wykonaj `./run-local.sh`. Dołączona, ignorowana przez Git kopia Node.js 24 znajduje się w `.runtime/`. Po sklonowaniu repozytorium na innym komputerze zainstaluj Node.js 24 i użyj `npm ci` oraz `npm run dev`.

## Edycja wizualna

Pole `bodyHtml` korzysta z CKEditor 5 (lokalna integracja `@_sh/strapi-plugin-ckeditor`, konfiguracja w `src/admin/app.js`). HTML jest formatem zapisu; autor używa paska formatowania. Są dostępne nagłówki, pogrubienie, kursywa, podkreślenie, linki, listy, cytaty, tabele, separator i biblioteka mediów. Po wybraniu obrazu można edytować podpis, tekst alternatywny i ustawienie. Wbudowane style CKEditora mogą normalizować znaczniki; przed migracją wykonano kopię SQLite w ignorowanym `.backups/`. Podgląd edytora nie jest wierną kopią całego layoutu strony.

Integracja używa otwartoźródłowego CKEditora z konfiguracją `licenseKey: 'GPL'`, bez klucza trial, zewnętrznego CDN i funkcji premium. Przy dystrybucji edytora obowiązują warunki licencji CKEditora; samej instalacji nie towarzyszy abonament.

`breadcrumbs` to pole nawigacji powiązane z artykułem: lista pozycji z nazwą (`label`) i opcjonalnym lokalnym adresem (`href`). Ostatnia pozycja zwykle nie ma adresu. Nawigację edytuj i publikuj razem z artykułem.

Ilustracje starego Ur są skopiowane do `public/grafika` na potrzeby podglądu CMS. Nowe obrazy wybieraj z biblioteki mediów. Na produkcji skonfiguruj publiczny adres mediów po stronie Nuxta (`NUXT_STRAPI_MEDIA_URL`).

Po instalacji pluginu i zmianie konfiguracji panelu zatrzymaj własny `npm run dev`, wykonaj `npm run build` i uruchom ponownie `npm run dev`.

## Weryfikacja migracji

`npm test` sprawdza migrację stopki i ochronę istniejących wersji roboczych. Sprawdzono również oba buildy produkcyjne, zachowanie tekstu, klas CSS, 11 obrazów, 9 podpisów i 37 linków Ur podczas przejścia przez edytor w Firefoxie oraz publikację na osobnej bazie bez przebudowy Nuxta.

Podgląd CKEditora używa `src/admin/editor-styles.js`: ilustracje i podpisy są pełnymi blokami, a panele informacyjne nie opływają tekstu. Reguły dotyczą wyłącznie edytora i nie zmieniają HTML ani stylów Nuxta. Sprawdzono układ przy szerokościach okna 1280 i 640 px oraz niezmienność wyniku `editor.getData()` po zastosowaniu stylów.

## Strona główna i formatowanie nowego tekstu

Artykuł „Starożytny Sumer - Strona o cywilizacji Sumerów” ma ścieżkę `/`. `SEED_HOME=true` importuje go lokalnie tylko wtedy, gdy nie istnieje; nie nadpisuje edycji ani szkiców. Import obejmuje całą dotychczasową treść strony głównej, a względne linki są zamienione na adresy od korzenia witryny.

W CKEditorze wybierz akapit, otwórz „Style” i wybierz „Wstęp artykułu” — edytor doda klasę `wstep` bez wpisywania HTML. Daty i bibliografię uzupełniaj w osobnych polach stopki, opisanych poniżej. Ponowne wybranie aktywnego stylu usuwa go z akapitu. Nagłówki wybieraj z listy nagłówków. Definicje są w `src/admin/article-style-definitions.json`; wygląd w CMS jest podglądem, a wygląd opublikowanej treści określa CSS Nuxta.

## Stopka artykułu — trzy sekcje

- **Daty**: komponent z wyborem daty pierwszej publikacji i daty aktualizacji treści. To daty redakcyjne, niezależne od technicznego `publishedAt` Strapi.
- **Źródła**: edytor wizualny listy bibliograficznej, z kursywą i linkami.
- **Ilustracje**: edytor wizualny listy źródeł ilustracji (np. „Ryc. 1: …”). To podpisy autorstwa/pochodzenia, a nie upload obrazów.

Nie wpisuj nagłówków „Źródła” i „Ilustracje” w tych polach — Nuxt dodaje je automatycznie. Używaj listy punktowanej; zachowasz dotychczasowy wygląd. Puste pola i sekcje są pomijane.

Migracja `src/utils/migrate-article-footer.js` przenosi rozpoznaną stopkę HTML do pól tylko w szkicach bez istniejących danych stopki. Usuwa z treści szkicu wyłącznie rozpoznany fragment; nie nadpisuje własnych pól i nie publikuje zmian. Nieznane struktury pozostawia bez zmian. Kopia bazy sprzed migracji znajduje się lokalnie w `.backups/`. Stara publikacja nadal korzysta z HTML, a po opublikowaniu szkicu z nowego komponentu. Starszy akapit `.daty_zrodla`, np. ze strony głównej, nie jest automatycznie migrowany.

Po zmianie konfiguracji panelu uruchom ponownie `npm run dev` i odśwież przeglądarkę. Testy migracji: `npm test`.

Opisy dat są edytowalne w sekcji Daty: `firstPublishedLabel` (Opis daty pierwszej publikacji) i `contentUpdatedLabel` (Opis daty aktualizacji). Domyślnie mają dotychczasowe brzmienie. Wpisuj je bez końcowego dwukropka — Nuxt dodaje go automatycznie. Pusty opis oznacza wyświetlenie samej daty. Zmiana opisu wymaga publikacji artykułu, bez przebudowy frontendu.

Przycisk **Zwykły akapit** w pasku edytora treści zmienia wskazany fragment na standardowy akapit i usuwa wyróżnienie wstępu. Zachowuje pogrubienia, kursywę i linki. Wynikiem jest zwykłe `<p>`; wygląd zapewnia dotychczasowy CSS artykułu w Nuxt, bez dodatkowej klasy i nowego arkusza CSS.

## Znak wodny po wstępie

Opcjonalny komponent **Znak wodny** zawiera **Grafikę** (pojedynczy obraz z biblioteki mediów) i **Tekst alternatywny (alt)**. Wybierz lub prześlij obraz i wpisz alt dla konkretnego artykułu. Pusty alt oznacza grafikę dekoracyjną. Aby nie wyświetlać znaku, usuń cały komponent. Nie wstawiaj dodatkowej kopii tej grafiki w edytorze tekstu.

Nuxt umieszcza komponent po pierwszym akapicie ze stylem „Wstęp artykułu”. Jeśli nie ma takiego akapitu, znak trafia po h1 (i istniejącej linii hr), a bez nagłówka — przed treścią. Klasa pozostaje `malyDingir`, więc dotychczasowy CSS nadal kontroluje wygląd.

Migracja `src/utils/migrate-watermarks.js` przenosi tylko rozpoznany mały znak bezpośrednio po wstępie do biblioteki mediów i komponentu w szkicu. Nie zmienia publikacji, nie zastępuje ręcznie ustawionego komponentu i nie usuwa końcowych obrazków klasy `dingir`. Identyczna grafika jest współdzielona w bibliotece mediów; alt jest niezależny dla każdego artykułu. Kopia bazy znajduje się w `.backups/`.

## Znak wodny na końcu artykułu

Drugie opcjonalne pole `footerWatermark` ma etykietę **Znak wodny na końcu artykułu** i korzysta z tego samego komponentu z **Grafiką** i **Tekstem alternatywnym (alt)**. Jest niezależne od znaku po wstępie. Możesz wybrać tę samą grafikę bez ponownego uploadu, ale podać inny alt.

Nuxt wyświetla końcowy znak klasą `dingir` pod blokiem „góra strony”, przed datami. Jeśli linku nie ma, znak pojawi się na końcu treści, przed stopką. Migracja rozpoznaje stary `img.dingir` tylko bezpośrednio po bloku `gora_strony`, przenosi go wyłącznie w szkicu i zachowuje link oraz dalszą treść. Nie wstawiaj dodatkowej kopii obrazu w CKEditorze. Usunięcie komponentu wyłącza końcowy znak.

## Tytuł odnośnika (title)

Formularz wstawiania i edycji odnośnika zawiera opcjonalne pole **Tytuł odnośnika (title)**. Jest dostępne w edytorze treści, źródeł i ilustracji. Zapisuje atrybut `title` w HTML linku; pusty tekst usuwa atrybut. Przy edycji istniejącego odnośnika pole odczytuje zapisany tytuł. Anulowanie nie zmienia treści; zapis można cofnąć. Dotyczy także odnośników na obrazkach. Frontend zachowuje `title` podczas sanitacji.

Rozszerzenie formularza jest w `src/admin/link-title.js` i korzysta z widoków LinkUI z zainstalowanej wersji CKEditora. Przy aktualizacji CKEditora należy ponownie sprawdzić formularz, klawiaturę, zapisywanie i cofanie. Po zmianie kodu panelu zrestartuj `npm run dev` i odśwież panel. Zmiany treści linku publikuj razem z artykułem.

Nagłówki sekcji (np. „Czym były Groby Królewskie?”) twórz przez listę nagłówków na pasku: **Nagłówek sekcji (H2)**. Ta opcja generuje zwykłe `<h2>` bez dodatkowych klas; wygląd określa dotychczasowy CSS frontendu.

## Ilustracje wewnątrz treści

Ustaw kursor w miejscu ilustracji i wybierz **Ilustracja** na pasku pola `bodyHtml`.
Wybierz przygotowaną **miniaturę** z biblioteki mediów oraz opcjonalnie osobny **pełny obraz** do powiększenia. Możesz przesłać pliki w tym samym oknie biblioteki. Miniatura trafia do `img.src`, pełny obraz wyłącznie do odnośnika otwieranego w nowej karcie.

Wybierz rozmiar (Pełna szerokość, Duży, Spory, Średni, Mały, Najmniejszy) oraz niezależnie położenie (bez opływania, po lewej lub po prawej). Wynik zachowuje klasy `Obraz`, `duzyObraz`, `sporyObraz`, `sredniObraz`, `malyObraz`, `najmniejszyObraz` oraz `plywaLewo`/`plywaPrawo`. Szerokości i zachowanie mobilne ustala istniejący `pictures.css` Nuxta; nie powstaje dodatkowy arkusz stylów.

Uzupełnij alt i opcjonalne tytuły. Po zatwierdzeniu wpisz podpis bezpośrednio pod obrazem w edytorze — działa pogrubienie, kursywa i linki. Aby zmienić ustawienia istniejącej ilustracji, zaznacz ją i ponownie wybierz **Ilustracja**. Podpis pozostaje zachowany. Anulowanie formularza nie zmienia treści. Opublikuj artykuł, aby zmiany były widoczne na stronie.

`src/extensions/upload/strapi-server.js` wyłącza generowanie dodatkowych miniatur i formatów responsywnych oraz optymalizację przesyłanych plików. Autor przygotowuje pliki przed wysłaniem; wybór rozmiaru w formularzu zmienia klasę CSS, nie przeskalowuje pliku. Dotychczasowe pliki i wygenerowane wcześniej warianty pozostają zachowane. Nowe obrazy używają dokładnie przesłanych plików.

Formularz: `src/admin/IllustrationDialog.jsx`; integracja modelu i starych klas: `src/admin/illustration.js`. Przy aktualizacji Strapi/CKEditora sprawdź również opakowanie pola w `src/admin/with-illustration-dialog.jsx`.

## Galeria zdjęć

W treści artykułu ustaw kursor w miejscu galerii i kliknij **Galeria → Dodaj zdjęcia z biblioteki**. Wybierz jeden lub kilka obrazów. Edytor użyje miniatury Strapi, jeśli jest dostępna, i powiąże ją z oryginałem. Miniaturę i powiększenie można też wybrać osobno. Uzupełnij tekst alternatywny i opis powiększenia, ustaw kolejność przyciskami **W górę** i **W dół**, następnie kliknij **Zastosuj** i zapisz artykuł.

Aby zmienić galerię, zaznacz cały blok i kliknij **Edytuj galerię**. Po usunięciu ostatniego zdjęcia możesz zatwierdzić usunięcie galerii. Pliki pozostaną w bibliotece mediów.

Edytor rozpoznaje dawne bloki `div#galeria` z odnośnikami zawierającymi pojedyncze obrazy. Zapisuje je jako `div.article-gallery`, dzięki czemu w artykule może być kilka galerii. Frontend obsługuje oba warianty.

## Tabele w artykułach

Wybierz **Wstaw tabelę**, wskaż liczbę wierszy i kolumn i ustaw kursor w komórce. W menu **Style** możesz wybrać jeden z dwóch wariantów.

- **Tabela standardowa** sprawdza się w zestawieniach liczbowych. Ma naprzemienne tło wierszy. Taki wygląd otrzymuje także nowa tabela bez przypisanego stylu.
- **Tabela informacyjna** służy do zestawień tekstowych. Zajmuje 75% szerokości na komputerze i całą dostępną szerokość na telefonie.

Pasek tabeli pozwala ustawić nagłówki, scalać komórki i włączyć podpis. Źródło można wpisać w podpisie. Indeks dolny i górny są dostępne na głównym pasku edytora. Na wąskim ekranie szeroką tabelę można przewijać w poziomie.

## Dymki odnośników zewnętrznych

W **Menedżerze treści → Typy pojedyncze → Dymki odnośników zewnętrznych** dodaj dymek. Wpisz nazwę serwisu i stały identyfikator (np. `starozytnaAsyria`, bez znaku `#`). Możesz dostosować oba komunikaty, grafikę i tekst alternatywny. Zapisz i opublikuj ustawienia. Zmiana identyfikatora wymaga ponownego przypisania dymka w linkach.

W CKEditorze zaznacz tekst i użyj **Ctrl+K**. Wpisz docelowy URL, wybierz **Dymek informacyjny** i zatwierdź. Dymek wymusza otwarcie nowej karty. Po wybraniu **Bez dymka** możesz samodzielnie ustawić otwieranie w nowej karcie. Zapisz i opublikuj artykuł.

Lista w edytorze korzysta z publicznego zapytania GraphQL `linkTooltips`. Frontend rozpoznaje klasę `wyzwalacz` i atrybut `data-tooltip="#starozytnaAsyria"`. Bez opublikowanego dymka odnośnik nadal działa. Przy wdrożeniu zaktualizuj Strapi przed frontendem i przenieś ustawienia oraz grafikę wraz z treścią.

## Pismo klinowe i transliteracja

W treści artykułu, źródłach i źródłach ilustracji otwórz **Znaki specjalne** i wybierz **Sumeryjskie znaki liczbowe**, **Schematy znaków liczbowych** (duże ◯ i małe ○ koło), **Sumeryjskie znaki klinowe** lub **Znaki transliteracyjne**. Kliknięcie symbolu wstawia zwykły tekst Unicode. Listę znaków i ich opisy można uzupełniać w `src/admin/sumerian-characters.js`.

Panel i frontend używają lokalnych kopii Noto Sans Cuneiform Regular (Google Fonts, SIL OFL 1.1). Licencja znajduje się w `public/fonts/cuneiform/OFL.txt`. Krój pokazuje jeden wariant graficzny znaku. Przy omawianiu kształtu konkretnego zabytku lub dawnego wariantu pisma warto zachować ilustrację.

Dla znaku 𒊹 (ŠAR₂, 3600, U+122B9) edytor i strona używają własnego wariantu klinowego Sumer Shar2. Aby odtworzyć plik WOFF2, uruchom `python3 scripts/build-shar2.py` z pakietami fontTools i Brotli, a następnie skopiuj plik z `src/admin/fonts/cuneiform/` do `public/fonts/cuneiform/` w projekcie web.
