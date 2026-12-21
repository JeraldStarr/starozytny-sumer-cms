# Starożytny Sumer — przewodnik redaktora

Po zalogowaniu do Strapi otwórz **Content Manager**. Zacznij od miejsca, w którym czytelnik zobaczy zmianę.

| Co chcesz zmienić? | Gdzie to znajdziesz? |
| --- | --- |
| Tytuł serwisu, podtytuł, okres historyczny lub wspólne etykiety | Single Types → [Ustawienia serwisu](#ustawienia-serwisu) |
| Pozycje i podpozycje nawigacji | Single Types → [Menu główne](#menu-główne) |
| Nowości i polecane artykuły | Single Types → [Panel boczny](#panel-boczny) |
| Informację o zewnętrznym serwisie | Single Types → [Dymki odnośników zewnętrznych](#dymki-odnośników-zewnętrznych) |
| Stronę główną, tekst artykułu, daty lub bibliografię | Collection Types → [Artykuły](#artykuły) |
| Ilustrację, galerię, spis treści, ramkę lub tabelę | [CKEditor](#ckeditor) |

**Save** zachowuje szkic. **Publish** udostępnia zmianę czytelnikom. Każdy dokument publikujesz osobno. Jeśli dodajesz artykuł i prowadzący do niego odnośnik w menu, najpierw opublikuj artykuł, a potem menu.

## Mapa treści CMS

Zmiany wspólne dla serwisu wprowadzasz w sekcji **Single Types**. Treść konkretnej strony znajdziesz w **Collection Types → Artykuły**.

```mermaid
flowchart LR
    cms["Content Manager"] --> single["Single Types"]
    cms --> collection["Collection Types"]
    single --> settings["Ustawienia serwisu"]
    settings --> labels["Nagłówek i wspólne etykiety"]
    single --> menu["Menu główne"]
    menu --> links["Pozycje i podmenu<br/>do czterech poziomów"]
    single --> sidebar["Panel boczny"]
    sidebar --> entries["Ozdoba i trzy listy artykułów"]
    single --> tips["Dymki odnośników zewnętrznych"]
    tips --> tip["Nazwa, identyfikator,<br/>teksty i grafika"]
    collection --> articles["Artykuły"]
    articles --> meta["Tytuł, ścieżka i opis"]
    articles --> nav["Ścieżka nawigacji"]
    articles --> body["Treść w CKEditorze"]
    articles --> marks["Znaki wodne po wstępie<br/>i na końcu artykułu"]
    articles --> footer["Daty, źródła i źródła ilustracji"]
```

## Single Types

Każdy z czterech typów ma jeden wspólny dokument dla całego serwisu. Powtarzalne elementy, takie jak wpisy panelu, edytujesz wewnątrz tego dokumentu.

### Ustawienia serwisu

Aby zmienić nagłówek na wszystkich stronach, odszukaj trzy pola w tym dokumencie.

| Pole | Wartość domyślna |
| --- | --- |
| Tytuł w nagłówku | Starożytny Sumer |
| Podtytuł w nagłówku | Strona o cywilizacji Sumerów |
| Zakres dat w nagłówku | ok. 3750-2004 p.n.e. |

Pozostałe pola określają teksty odnośników do góry strony, mapy strony i kontaktu, tekst przed ścieżką nawigacji oraz jej etykietę dla czytników ekranu, nagłówki sekcji Źródła i Ilustracje oraz globalny opis obrazka (`title`). Wszystkie pola są wymagane. Własny tekst alternatywny konkretnego obrazu wpisz przy ilustracji.

### Menu główne

Dodaj pozycję w `items`, wpisz nazwę i adres. Dla strony serwisu podaj ścieżkę od ukośnika, dla zewnętrznej pełny adres HTTP lub HTTPS. W polu `children` dodaj podmenu. Możesz utworzyć do czterech poziomów łącznie. Ustaw kolejność pozycji tak, jak mają się pojawić na stronie.

### Panel boczny

Redaktor ręcznie układa trzy listy. Nawet lista **Najczęściej odwiedzane** wymaga wyboru wpisów.

| Sekcja | Pole |
| --- | --- |
| Co nowego | `news` |
| Ostatnio aktualizowane | `recentlyUpdated` |
| Najczęściej odwiedzane | `mostVisited` |

Każdy wpis wymaga tytułu i adresu. Możesz dodać datę, zajawkę, obraz i tekst alternatywny. Ozdobę całego panelu ustaw osobno w polu `watermark`. Strona pomija puste listy i ukrywa panel, gdy wszystkie trzy są puste.

### Dymki odnośników zewnętrznych

1. Dodaj dymek. Wpisz nazwę serwisu oraz unikalny identyfikator, np. `starozytnaAsyria` bez znaku `#`. Zachowaj identyfikator przy późniejszej edycji, bo łączy dymek z linkami.
2. Opcjonalnie dodaj tekst górny, tekst dolny, grafikę i jej opis alternatywny. Opublikuj dokument z dymkami.
3. W artykule zaznacz tekst, naciśnij **Ctrl+K**, wpisz adres i wybierz **Dymek informacyjny**. Zatwierdź i opublikuj artykuł.

Link z dymkiem otwiera nową kartę. Wybierz **Bez dymka**, aby samodzielnie ustawić sposób otwierania linku.

## Collection Types

### Artykuły

To jedyna kolekcja redakcyjna. Każdy dokument odpowiada jednej stronie. **Stronę główną znajdziesz po ścieżce `/`.**

| Pole | Jak je uzupełnić |
| --- | --- |
| Tytuł (`title`) | Wymagany. Pojawia się w tytule karty przeglądarki. |
| Ścieżka (`path`) | Wymagana i unikalna. Zaczyna się od `/`. Zachowaj istniejący adres, aby opublikowane linki nadal działały. |
| Opis (`description`) | Krótko przedstaw temat strony. Opis trafia do metadanych. |
| Treść (`bodyHtml`) | Wymagana. Wpisz tekst i wstaw elementy w [CKEditorze](#ckeditor). |
| Ścieżka nawigacji (`breadcrumbs`) | Dodaj pozycje od ogólnej do szczegółowej. Każda wymaga nazwy. Adres lokalny jest opcjonalny. Bieżącą stronę zwykle zostaw bez linku. |
| Znak wodny (`watermark`) | Wybierz grafikę wyświetlaną po wstępie. Bez wstępu trafi za nagłówek H1, a przy jego braku na początek treści. |
| Znak wodny na końcu artykułu (`footerWatermark`) | Wybierz niezależną grafikę przed datami. Dla obu znaków możesz zostawić pusty opis alternatywny, jeśli obraz jest ozdobny. |
| Daty (`dates`) | Podaj datę pierwszej publikacji i aktualizacji treści. Są niezależne od dat zapisu w Strapi. Opisy dat wpisz bez końcowego dwukropka. Pusty opis pozostawia samą datę. |
| Źródła (`sources`) | Wpisz bibliografię, np. jako listę numerowaną. |
| Ilustracje (`illustrationSources`) | Wpisz autorów i źródła obrazów, np. „Ryc. 1. Fot. …”. Same obrazy wstaw w treści. |

## CKEditor

Pełny pasek znajdziesz w treści artykułu. Pola **Źródła** i **Ilustracje** mają krótszy pasek z pogrubieniem, kursywą, linkami, listami punktowanymi i numerowanymi oraz cofaniem i ponawianiem zmian. Znaki klinowe możesz tam wkleić jako tekst.

### Mapa narzędzi edytora

Diagram grupuje narzędzia według zastosowania. Wybierz pole po lewej, aby sprawdzić, co możesz w nim wstawić lub sformatować.

```mermaid
flowchart LR
    body["Treść artykułu"] --> structure["Struktura"]
    structure --> sections["Akapity, nagłówki H2 i H3,<br/>spis treści i linia pozioma"]
    body --> media["Obrazy"]
    media --> images["Ilustracja z podpisem<br/>lub galeria"]
    body --> blocks["Bloki treści"]
    blocks --> elements["Ramka, sekcja rozwijana,<br/>cytat i tabela"]
    body --> styles["Style"]
    styles --> paragraph["Wstęp artykułu<br/>i Pobieranie PDF"]
    styles --> tables["Tabela standardowa<br/>i Tabela informacyjna"]
    body --> text["Tekst i znaki"]
    text --> formatting["Rozmiar pisma, podkreślenie,<br/>indeksy i znaki specjalne"]
    body --> common["Wspólne narzędzia"]
    refs["Źródła i Ilustracje<br/>w stopce"] --> common
    common --> basic["Pogrubienie, kursywa,<br/>linki i listy"]
    common --> history["Cofanie i ponawianie zmian"]
```

### Akapity, nagłówki i spis treści

1. Ustaw kursor w pierwszym akapicie i wybierz **Style → Wstęp artykułu**. Przycisk **Zwykły akapit** usuwa styl bloku, zachowując linki, pogrubienia i kursywę.
2. Dla głównych sekcji wybierz **Nagłówek sekcji (H2)**, a dla podsekcji **Nagłówek sekcji (H3)**.
3. Ustaw kursor w miejscu spisu i wybierz **Wstaw spis treści**. Spis korzysta z H2. Jeśli brakuje pozycji, sprawdź poziom nagłówka. Aby skrócić nazwę tylko w spisie, zaznacz blok i wybierz **Edytuj spis treści**.

### Ilustracja i galeria

- **Ilustracja** pozwala wybrać miniaturę z **Media Library** i opcjonalnie osobny obraz do powiększenia. Ustaw rozmiar, opływanie tekstem i opis alternatywny. Po zaznaczeniu obrazu możesz włączyć podpis lub ponownie otworzyć formularz.
- **Galeria → Dodaj zdjęcia z biblioteki** pozwala wybrać kilka obrazów. Sprawdź miniatury i powiększenia, wpisz opisy, ustaw kolejność przyciskami **W górę** i **W dół**, następnie wybierz **Zastosuj**. Aby wrócić do ustawień, zaznacz galerię i wybierz **Edytuj galerię**.

### Ramka i sekcja rozwijana

- **Wstaw ramkę** wyróżnia informację obok tekstu. Wybierz **Po lewej** lub **Po prawej**. Wewnątrz ramki możesz zmienić jej położenie lub użyć **Usuń ramkę**.
- **Wstaw sekcję rozwijaną** dodaje blok po bieżącym akapicie. Wpisz tytuł i naciśnij **Enter**, aby przejść do treści. W menu **Sekcja rozwijana** wybierz stan dla czytelnika. Początkowo sekcja jest zwinięta, choć w edytorze pozostaje otwarta. Aby kontynuować artykuł poza blokiem, wybierz **Wstaw akapit po sekcji**. **Usuń sekcję** usuwa również jej treść.

### Tabele, listy i cytaty

Wstaw tabelę, wybierz liczbę wierszy i kolumn. Na pasku tabeli ustaw nagłówki, scal komórki lub włącz podpis. W menu **Style** wybierz **Tabela standardowa** do danych liczbowych albo **Tabela informacyjna** do zestawień tekstowych.

Na głównym pasku znajdziesz też listę punktowaną, listę numerowaną, cytat blokowy i linię poziomą.

### Linki i pliki PDF

Zaznacz tekst i naciśnij **Ctrl+K**. Wpisz adres i opcjonalny tytuł odnośnika. Do linku zewnętrznego możesz przypisać [opublikowany dymek](#dymki-odnośników-zewnętrznych). Dla pliku PDF utwórz link do pliku, a następnie nadaj akapitowi styl **Pobieranie PDF**. Sam styl zmienia wygląd akapitu.

### Formatowanie tekstu i znaki sumeryjskie

Zaznacz fragment, aby zmienić rozmiar pisma, włączyć pogrubienie, kursywę, podkreślenie, indeks dolny lub górny. Pomyłkę możesz cofnąć i ponowić zmianę.

W menu **Znaki specjalne** wybierz grupę **Sumeryjskie znaki liczbowe**, **Schematy znaków liczbowych**, **Sumeryjskie znaki klinowe** lub **Znaki transliteracyjne**. Kliknij symbol, aby wstawić go w miejscu kursora. Znak jest tekstem Unicode, więc można go kopiować i wyszukiwać.

## Kontrola publikacji

- Przed publikacją sprawdź ścieżkę, nagłówki H2, kolejność ilustracji i zgodność ich numerów ze źródłami.
- Po publikacji otwórz adres artykułu na dużym i małym ekranie. Sprawdź spis treści, linki, powiększenia i stan sekcji rozwijanych. Wygląd w edytorze może różnić się od strony.
- Jeśli brakuje pozycji menu, wpisu panelu lub dymka, sprawdź publikację odpowiedniego dokumentu w sekcji **Single Types**.

Informacje o instalacji i konfiguracji znajdziesz w [README](../README.md).
