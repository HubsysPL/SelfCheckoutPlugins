# Self Checkout Simulator — Katalog Wtyczek

Oficjalne repozytorium rejestru wtyczek dla aplikacji **[Self Checkout Simulator](https://github.com/HubsysPL/SelfCheckoutSimulator)**.

Plik [`registry.json`](registry.json) jest domyślnym źródłem dla Panelu Administracyjnego kasy (zakładka **Wtyczki**).

## Jak działa instalacja?

1. Kasa pobiera indeks [`registry.json`](registry.json) z gałęzi `main`.
2. Administrator wybiera wtyczkę w Panelu Admina i klika **Pobierz i zainstaluj**.
3. Serwer pobiera paczkę `.zip` z pola `downloadUrl`, weryfikuje sumę kontrolną `sha256`, sprawdza uprawnienia oraz `minAppVersion`, a następnie rozpakowuje ją do `DATA_DIR/plugins/<id>/`.

## Zgłaszanie własnej wtyczki (Pull Request)

1. Zrób fork tego repozytorium.
2. Przygotuj paczkę `.zip` zawierającą na najwyższym poziomie `manifest.json` oraz pliki wtyczki (np. `public/index.html`).
3. Umieść paczkę w katalogu `packages/<id>-<version>.zip` (lub podaj własny stabilny adres HTTPS w `downloadUrl`).
4. Oblicz sumę SHA-256 paczki:
   ```bash
   sha256sum packages/<id>-<version>.zip
   ```
5. Dopisz wpis swojej wtyczki do tablicy `plugins` w `registry.json` (pole `"verified": false` dla wtyczek społecznościowych).
6. Uruchom lokalnie walidator i otwórz Pull Request:
   ```bash
   node scripts/validate.js
   ```

## Wymagane pola wpisu w `registry.json`

- `id` — identyfikator (`^[a-z0-9-]+$`)
- `name` — nazwa wyświetlana w katalogu
- `version` — wersja SemVer (`X.Y.Z`)
- `description` — krótki opis działania
- `author` — autor lub organizacja
- `license` — np. `MIT`
- `minAppVersion` — minimalna wersja Self Checkout Simulator (np. `1.1.0`)
- `permissions` — tablica z listy dozwolonych uprawnień:
  `settings:read`, `settings:write`, `transaction:read`, `transaction:write`, `employees:read`, `media:write`, `loyalty:read`, `receipts:read`, `customer:auth`, `routes:register`
- `downloadUrl` — bezpośredni URL do paczki `.zip`
- `sha256` — 64-znakowa suma kontrolna SHA-256 paczki `.zip`
- `verified` — `true` dla oficjalnych/zweryfikowanych wtyczek, `false` dla społecznościowych

## Zgłaszanie błędów

Błędy dotyczące systemu wtyczek zgłaszaj w repozytorium głównym:
[HubsysPL/SelfCheckoutSimulator/issues](https://github.com/HubsysPL/SelfCheckoutSimulator/issues)
