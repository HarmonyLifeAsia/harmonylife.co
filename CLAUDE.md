@AGENTS.md

# harmonylife.co (harmony-life)

Strona inwestycyjna Harmony Life: projekty (SOLAYA, Oasis, Hill 2 oraz oddane Harmony Life One i Hill), referencje, newsletter. Oasis ma własną podstronę, która zastąpiła prezentację Canva (29.09). Repo HarmonyLifeAsia/harmonylife.co (do 3.12.2026 `harmony-life`), gałąź `main`, Vercel.

## Komendy

```bash
npm run dev
npm run lint
npm run build
```

## Stan (20.12.2026)

Projekt Harmony Life Wellness usunięty ze strony (1.12.2026). Harmony Life One pokazuje wyłącznie prawdziwe zdjęcia (galeria z `harmony-life-one/real/` plus `basen-dzien.webp` i `basen-lezaki.webp` skopiowane z repo harmonylife.asia, `public/images/real/`); rendery 01–08 i sekcja „Wizualizacja → rzeczywistość” usunięte. `.video-originals/tour-1..4`: wizualizacje przyszłego projektu, w treściach zawsze z podpisem „wizualizacja”.

Jasna wersja strony (1.12.2026, decyzja Roberta po makiecie): jedyna wersja, bez przełącznika. Tokeny semantyczne w `app/globals.css`: `primary` (len), `ink` (tekst, dawniej `cream`), `gold` (brąz w tekście), `surface`/`surface-soft` (karty), `sand` (pasma sekcji), `field` (pola), `btn`/`btn-text` (przycisk główny), cienie `shadow-card`/`lift`/`float`/`modal`. Stałe kolory nad wideo i zdjęciami: `scrim`/`onscrim`/`onscrim-gold`. Klasa `.dark-island` (stopka, sticky CTA) przełącza tokeny na dawną ciemną paletę. Nawigacja jest przezroczysta tylko na trasach z ciemnym hero (regex w `Navigation.tsx`).

Audyt całej strony w nocy 1/2.12.2026: raport `docs/audyt/2026-12-02-audyt-strony.md` (ustalenia, decyzje Roberta, lista commitów). Poprawki z audytu wdrożone 2.12.2026 rano (18 osobnych commitów, każdy do cofnięcia przez `git revert`); otwarte decyzje Roberta w sekcji „Decyzje na rano” raportu. Adresy profili społecznościowych w `SOCIAL_LINKS` (`app/_data/site.ts`), puste = ikona ukryta. Piksel Meta ładuje `MetaPixel.tsx` dopiero po zgodzie z banera. Canonical i hreflang stron robi `app/_i18n/seo.ts` (`localizedAlternates`, `plOnlyAlternates`); nowa strona dostaje je w `generateMetadata`. Kontrast: tekst pomocniczy minimum `text-ink/65`, złoto `#7C6136`. Galerie projektów (`MediaGallery` → `MediaImage`) renderują `next/image` z `fill` i `sizes` (2.12.2026, po pustych kafelkach Oasis na telefonie); nowa galeria albo siatka o innej liczbie kolumn podaje własne `sizes`, zwykły `<img>` z oryginałem z `public/images` nie wraca. Karty projektów na stronie głównej (3.12.2026, po trzecim zgłoszeniu Roberta „kafelki nie są jedna pod drugą”): jedna kolumna, od `md` karta pozioma ze zdjęciem z lewej, miniatury `loading="eager"` (sekcja leży za 400vh wideo, leniwe ładowanie startowało dopiero przy przewinięciu), ceny PL z twardą spacją między tysiącami. Projekty partnerskie (6.12.2026, Hillyard Grove z repo `HGSamui`): pole `partnerUrl` w `projects.ts`, status `Partner`, lista `partnerProjects` doklejana na końcu „Dostępne teraz”; karta otwiera stronę partnera w nowej karcie, `/{lang}/projects/{slug}` przekierowuje tam, licznik, mapa strony i program partnerski ich nie liczą; spec `docs/superpowers/specs/2026-12-06-hillyard-grove-karta-partnerska-design.md`.

Kontakt przez WhatsApp (9.12.2026, commit 1e4c909): formularze kontaktowe (strona główna, kontakt, projekty, partnerzy, Klub Inwestora, SOLAYA, szybki kontakt w willi) usunięte; zastąpił je przycisk WhatsApp z gotową wiadomością w języku strony i nazwą projektu/willi (`whatsappUrl()` w `app/_data/site.ts`, `WhatsAppContact`, hook `useConsultUrl`, sekcja `whatsapp` w słownikach pl/en/de). Przyciski „Umów konsultację” prowadzą na WhatsApp, nie do Calendly (`CALENDLY_URL` zostaje w `site.ts`, nic go nie używa). Zostały formularze `FilmLeadForm` (`/film`, `/kampania_1`) i newsletter. Nowy kontakt dodawaj przez `WhatsAppContact`, nie przez nowy formularz.

Materiały Oasis poza stroną (`presentations/assets/oasis/`, 20.12.2026 zacommitowane lokalnie): `folder-1syp-typ-a.html/.pdf` (folder A4 Typ A, promocja 5,5 mln THB), `folder-img/`, `koncepcja-uslugi/` (strefa usług przy drodze, wariant 1 i 2b, model 3D, skrypty `rysuj-*.mjs`). To pliki robocze do prezentacji, nie część aplikacji; szczegóły i założenia w pamięci `_pamiec/harmonylifeco/` (oasis-oferty-per-typ-willi, oasis-strefa-uslug-przy-drodze, oasis-model-3d-osiedla). Archiwum `pakiet-chatgpt-model-3d.zip` jest poza gitem (kopia katalogu obok).

## Co dalej (nowa sesja: czytaj to najpierw, nie pytaj o kontekst)

- 22.12.2026: wdrożona oferta 50/50 (10 willi Oasis, `app/_data/oasisInstallment.ts`, baner w `CinematicTour.tsx`); promocja 5,5 mln usunięta. Wirtualny spacer 3D (commit 72528bf) jest na GitHubie, ale NIE na produkcji: wdrożenie zrobiono z kopii bez niego, więc zwykłe `vercel --prod` by go opublikowało, dopiero po zgodzie Roberta.
- Brak otwartych zadań kodowych. Gałąź `main`, ostatnie commity lokalne; push/wdrożenie tylko po wyraźnej zgodzie Roberta („publikuj”).
- Czeka na odbiór Roberta: karty projektów w jednej kolumnie (3.12), karta Hillyard Grove (6.12, USD do potwierdzenia), kontakt przez WhatsApp (9.12).
- Otwarte decyzje z audytu: `docs/audyt/2026-12-02-audyt-strony.md`, sekcja „Decyzje na rano”.
- Gałęzie zdalne `claude/*` (great-lovelace, harmony-upload, nowa-era-website, upbeat-bell) to stare, niepowiązane historie (czerwiec–październik); nie scalać do `main`. Origin `main` jest 1 commit za lokalnym `main` (czeka na „publikuj”).
- Większa skala (do decyzji Roberta, każde to osobna specyfikacja w `docs/superpowers/specs/`): usunięcie martwego `CALENDLY_URL` i kodu po formularzach; uzupełnienie `SOCIAL_LINKS`; potwierdzenie założeń programu partnerskiego; polityka EN/DE z audytu; ceny USD partnera Hillyard Grove; decyzje o wideo i zespole z raportu audytu.
- `AGENTS.md` jest odświeżany przez `next dev`; zmiany w nim commituj razem z pracą, nie cofaj.
- Przed pracą: `git status`, przeczytaj indeks pamięci (niżej) i `node_modules/next/dist/docs/` dla API Next.js.

## Zasady

- Treści inwestycyjne: żadnych obietnic zwrotu, procentów ani gwarancji bez akceptacji prawnika (zasada ze skilla `glos-harmony-life`).
- Nazwy plików graficznych bez polskich znaków (NFD/NFC psuje się między macOS, git i Vercel).

## Pamięć z poprzedniego Claude

Indeks: `/Users/robing/Documents/claude/_pamiec/harmonylifeco/MEMORY.md`. Czytaj na początku pracy; szczegóły wdrożeń, decyzje i uwagi Roberta są tam, nie w repo.
