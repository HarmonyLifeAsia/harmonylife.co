# Hillyard Grove: karta oferty partnerskiej na stronie głównej (6.12.2026)

## Po co

Robert sprzedaje Hillyard Grove (31 willi z basenem, Mae Nam; deweloper Banyan Grove Development) we współpracy z deweloperem i chce tę ofertę na harmonylife.co „jako naszą ofertę, którą sprzedajemy, jako partnerstwo”, na samym końcu listy. Pełna oferta żyje na hgsamui.com (projekt w folderze `HGSamui`, ta sama organizacja GitHub).

## Decyzje (zaakceptowane przez Roberta 6.12.2026)

- **Miejsce:** ostatnia karta w „Dostępne teraz”, pod Hill 2. Odrzucone: osobny nagłówek „Oferta partnerska” pod wyprzedanym Hill (oferta jest w sprzedaży, a plakietka mówi „Partnerstwo”).
- **Link:** karta otwiera hgsamui.com w nowej karcie (PL → `/pl`, EN i DE → `/en`); bez podstrony u nas. Odrzucone: pełna podstrona jak Oasis (dublowanie treści w trzech językach). Adres `/{lang}/projects/hillyard-grove` przekierowuje na stronę partnera.
- **Liczby:** licznik „4 projekty na Samui”, mapa strony i program partnerski bez zmian; projekt partnerski nie jest naszą inwestycją.
- **Bez paska promocji** na karcie (promocja 3 willi Frangipani z 1.12.2026 zostaje na hgsamui.com).

## Treść karty

Źródło faktów: `HGSamui/data/villa-types.ts` (typy F/P/C/T, 11+8+7+4 = 31 willi, 1–5 sypialni, 105–350 m², ceny od 6,9 mln THB) i słownik strony hgsamui.com (Mae Nam, pierwsze wille grudzień 2027, clubhouse). Kwota USD przeliczona kursem z kart Oasis i One (ok. 32,5 THB za dolara): `[DO SPRAWDZENIA]`; strona HG podaje tylko euro.

Zdjęcia: rendery skopiowane z `HGSamui/public/images` (wariant 2000 px) do `public/images/projects/hillyard-grove/` pod nazwami bez polskich znaków; na karcie osiedle o zmierzchu, na hover salon Payom.

## Jak

- `Project.partnerUrl` (nowe pole) i status `Partner`; `visibleProjects` pomija projekty partnerskie, `partnerProjects` to osobna lista doklejana na końcu listy „Dostępne teraz” w `app/[lang]/page.tsx`.
- `ProjectCard`: link zewnętrzny (`target="_blank"`, `rel="noopener noreferrer"`), napis „Strona projektu” zamiast „Zobacz szczegóły”, złota plakietka „Partnerstwo”.
- Słowniki PL/EN/DE: `statusLabels.Partner`, `projects.partnerSite`, `projectContent["hillyard-grove"]` (w tym zlokalizowany `partnerUrl`).
- Strona `/{lang}/projects/[slug]`: projekt z `partnerUrl` przekierowuje na stronę partnera, bez metadanych.
