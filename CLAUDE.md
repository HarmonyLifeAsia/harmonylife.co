@AGENTS.md

# harmonylife.co (harmony-life)

Strona inwestycyjna Harmony Life: projekty (SOLAYA, Oasis, Hill 2 oraz oddane Harmony Life One i Hill), referencje, newsletter. Oasis ma własną podstronę, która zastąpiła prezentację Canva (29.09). Repo HarmonyLifeAsia/harmonylife.co (do 3.12.2026 `harmony-life`), gałąź `main`, Vercel.

## Komendy

```bash
npm run dev
npm run lint
npm run build
```

## Stan (1.12.2026)

Projekt Harmony Life Wellness usunięty ze strony (1.12.2026). Harmony Life One pokazuje wyłącznie prawdziwe zdjęcia (galeria z `harmony-life-one/real/` plus `basen-dzien.webp` i `basen-lezaki.webp` skopiowane z repo harmonylife.asia, `public/images/real/`); rendery 01–08 i sekcja „Wizualizacja → rzeczywistość” usunięte. `.video-originals/tour-1..4`: wizualizacje przyszłego projektu, w treściach zawsze z podpisem „wizualizacja”.

Jasna wersja strony (1.12.2026, decyzja Roberta po makiecie): jedyna wersja, bez przełącznika. Tokeny semantyczne w `app/globals.css`: `primary` (len), `ink` (tekst, dawniej `cream`), `gold` (brąz w tekście), `surface`/`surface-soft` (karty), `sand` (pasma sekcji), `field` (pola), `btn`/`btn-text` (przycisk główny), cienie `shadow-card`/`lift`/`float`/`modal`. Stałe kolory nad wideo i zdjęciami: `scrim`/`onscrim`/`onscrim-gold`. Klasa `.dark-island` (stopka, sticky CTA) przełącza tokeny na dawną ciemną paletę. Nawigacja jest przezroczysta tylko na trasach z ciemnym hero (regex w `Navigation.tsx`).

Audyt całej strony w nocy 1/2.12.2026: raport `docs/audyt/2026-12-02-audyt-strony.md` (ustalenia, decyzje Roberta, lista commitów). Poprawki z audytu wdrożone 2.12.2026 rano (18 osobnych commitów, każdy do cofnięcia przez `git revert`); otwarte decyzje Roberta w sekcji „Decyzje na rano” raportu. Adresy profili społecznościowych w `SOCIAL_LINKS` (`app/_data/site.ts`), puste = ikona ukryta. Piksel Meta ładuje `MetaPixel.tsx` dopiero po zgodzie z banera. Canonical i hreflang stron robi `app/_i18n/seo.ts` (`localizedAlternates`, `plOnlyAlternates`); nowa strona dostaje je w `generateMetadata`. Kontrast: tekst pomocniczy minimum `text-ink/65`, złoto `#7C6136`. Galerie projektów (`MediaGallery` → `MediaImage`) renderują `next/image` z `fill` i `sizes` (2.12.2026, po pustych kafelkach Oasis na telefonie); nowa galeria albo siatka o innej liczbie kolumn podaje własne `sizes`, zwykły `<img>` z oryginałem z `public/images` nie wraca. Karty projektów na stronie głównej (3.12.2026, po trzecim zgłoszeniu Roberta „kafelki nie są jedna pod drugą”): jedna kolumna, od `md` karta pozioma ze zdjęciem z lewej, miniatury `loading="eager"` (sekcja leży za 400vh wideo, leniwe ładowanie startowało dopiero przy przewinięciu), ceny PL z twardą spacją między tysiącami. Projekty partnerskie (6.12.2026, Hillyard Grove z repo `HGSamui`): pole `partnerUrl` w `projects.ts`, status `Partner`, lista `partnerProjects` doklejana na końcu „Dostępne teraz”; karta otwiera stronę partnera w nowej karcie, `/{lang}/projects/{slug}` przekierowuje tam, licznik, mapa strony i program partnerski ich nie liczą; spec `docs/superpowers/specs/2026-12-06-hillyard-grove-karta-partnerska-design.md`.

## Zasady

- Treści inwestycyjne: żadnych obietnic zwrotu, procentów ani gwarancji bez akceptacji prawnika (zasada ze skilla `glos-harmony-life`).
- Nazwy plików graficznych bez polskich znaków (NFD/NFC psuje się między macOS, git i Vercel).

## Pamięć z poprzedniego Claude

Indeks: `/Users/robing/Documents/claude/_pamiec/harmonylifeco/MEMORY.md`. Czytaj na początku pracy; szczegóły wdrożeń, decyzje i uwagi Roberta są tam, nie w repo.
