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

Artykuł ma pola title, path (pełny dawny URL), description, bodyHtml, breadcrumbsHtml. bodyHtml zawiera HTML, aby zachować formatowanie pierwszej migracji. Zapisuj i publikuj zmiany w panelu.

Produkcja: `npm run build`, potem `npm start`. PostgreSQL: DATABASE_CLIENT=postgres oraz DATABASE_HOST, DATABASE_PORT, DATABASE_NAME, DATABASE_USERNAME, DATABASE_PASSWORD, DATABASE_SSL. Nigdy nie commituj .env ani bazy.

## Uruchomienie w przygotowanym środowisku

W tym katalogu wykonaj `./run-local.sh`. Dołączona, ignorowana przez Git kopia Node.js 24 znajduje się w `.runtime/`. Po sklonowaniu repozytorium na innym komputerze zainstaluj Node.js 24 i użyj `npm ci` oraz `npm run dev`.
