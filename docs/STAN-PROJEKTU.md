# harmonylife.co: stan projektu (przekazanie)

Stan na **22.12.2026, godz. 22:20** (czas Koh Samui). Sprawdzone tego dnia w git, na GitHubie, na Vercel i na żywej stronie. Punkty wzięte tylko z notatek mają dopisek „wg notatek”.

Ten plik wystarcza, żeby nowy system lub nowa osoba przejęła projekt. Repo jest **publiczne**: nie dopisuj tu haseł, kluczy ani danych klientów.

## 1. W skrócie

- Strona inwestycyjna Harmony Life (wille na Koh Samui) działa: https://www.harmonylife.co, języki PL / EN / DE.
- Kod jest w całości na GitHubie. `origin/main` = commit `784fb14`. Lokalnie jest jeden commit więcej: ten plik i `CLAUDE.md`, bez zmian w stronie, czeka na push.
- Produkcja = `784fb14` **bez** wirtualnego spaceru 3D (commit `72528bf`), który jest w repo, ale celowo nie został opublikowany.
- Ostatnia duża rzecz: oferta 50/50 na 10 willi Oasis, na produkcji od 22.12.2026.
- Nie ma rozgrzebanej pracy w kodzie. Otwarte są decyzje Roberta (punkt 6).
- 22.12 wieczorem: build, TypeScript i ESLint przechodzą (0 błędów, 19 ostrzeżeń o `<img>`). Testów automatycznych w projekcie nie ma.

**Uwaga: zwykłe `vercel --prod` z `main` opublikuje spacer 3D.** Najpierw potrzebna zgoda Roberta (punkt 6.1).

## 2. Gdzie co jest

| Co | Gdzie |
|---|---|
| Repo | github.com/HarmonyLifeAsia/harmonylife.co, gałąź `main`, publiczne |
| Folder lokalny | `/Users/robing/Documents/claude/www/harmonylife.co` |
| Hosting | Vercel, projekt `harmonylife-co`; wdrożenie ręczne z CLI, push sam nie publikuje |
| Dane willi (ceny, dostępność) | panel.harmonylife.asia, projekty `HLOASIS` i `SOLV`, przez `/api/oasis-units` i `/api/solaya-units` |
| Newsletter | `/api/newsletter` → webhook panelu |
| Kontakt | WhatsApp, numer w `app/_data/site.ts` |
| Formularz `/kampania_1` | Web3Forms |

Technologia: Next.js 16.4 (App Router), React 19, Tailwind v4, framer-motion, three.js (tylko spacer), Node 24. Własnej bazy danych strona nie ma.

### Najważniejsze pliki

| Plik | Za co odpowiada |
|---|---|
| `app/_data/projects.ts` | lista projektów, ceny, statusy, flagi `hidden` i `partnerUrl` |
| `app/_data/oasisInstallment.ts` | oferta 50/50: numery willi, cena, raty, teksty PL/EN/DE |
| `app/_data/oasis.ts`, `oasisContent.ts`, `oasisModelContent.ts` | treść strony Oasis i model finansowy |
| `app/_data/hlOneContent.ts`, `solayaContent.ts`, `partners.ts` | HL One, SOLAYA (ukryta), program partnerski |
| `app/_data/site.ts` | kontakt, WhatsApp, piksel Meta, profile społecznościowe |
| `dictionaries/{pl,en,de}.json` | teksty; nowy klucz trzeba dodać do wszystkich trzech |
| `app/_i18n/seo.ts` | canonical i hreflang |
| `app/globals.css` | kolory i cienie (tokeny) |
| `proxy.ts` | przekierowanie adresów bez języka na `/pl` |

## 3. Oferta na dziś

| Projekt | Na stronie | Uwagi |
|---|---|---|
| Harmony Life One | wille 4, 6 i 10 po 8,9 mln THB, gotowe, w najmie | decyzja z 1.12.2026 |
| Harmony Life Oasis | od 6,2 mln THB pod klucz | panel 22.12: 27 dostępnych, 25 sprzedanych, 1 zarezerwowana (nr 16), razem 53 |
| Harmony Life Hill 2 | „cena na zapytanie” | Robert 22.12: została willa nr 5 za 11 mln THB; strona tego nie pokazuje, panel wg notatek oznacza ją jako sprzedaną |
| Harmony Life Hill | wyprzedany | |
| Hillyard Grove | od 6,9 mln THB, karta partnerska do hgsamui.com | kwota w USD do sprawdzenia |
| SOLAYA Residence | ukryta (`hidden: true`) | dane i komponenty zostały w repo |

### Oferta 50/50 (Oasis, etap II)

- 10 willi 1-sypialnianych Typu A: nr 33–37, 39–42 i 45. 22.12 wszystkie są w panelu dostępne.
- Cena 6 200 000 THB z obowiązkowym wykończeniem pod klucz.
- 30% (1 860 000) po podpisaniu umowy, 20% (1 240 000) po fundamentach, basenie i filarach.
- 50% (3 100 000) w 12 równych ratach kwartalnych, ok. 288 653 THB każda, 7% rocznie, od uruchomienia obiektu. Klient płaci razem ok. 6 563 832 THB.
- Opłata dzierżawna jest poza ceną.
- Zastąpiła promocję 5,5 mln THB (wille 48–51), której nie ma już w kodzie strony.
- **Nieaktualny, nie wysyłać:** `presentations/assets/oasis/folder-1syp-typ-a.pdf` (stara cena 5,5 mln). Aktualny folder: `folder-1syp-typ-a-50-50.pdf`, ten sam plik jest do pobrania na stronie.
- Przy zmianie ceny lub numerów: `oasisInstallment.ts`, `promoNote` w `projects.ts` i trzech słownikach, nowy PDF.

## 4. Co zostało zrobione

| Data | Co | Commit | Produkcja |
|---|---|---|---|
| 22.12 | Większy baner i sekcja 50/50 na stronie głównej | `784fb14` | tak |
| 22.12 | Oferta 50/50 na stronie Oasis, promocja 5,5 mln zdjęta | `472624b` | tak |
| 22.12 | Założenia oferty i folder PDF 50/50 | `f15bac4`, `e639519` | PDF tak |
| 21.12 | Wirtualny spacer 3D po Oasis | `72528bf` | **nie** (adres daje 404) |
| 20.12 | Materiały Oasis w repo: folder Typ A, koncepcja strefy usług, model 3D | `d3dbb95` | nie dotyczy |
| 9.12 | WhatsApp zamiast formularzy i Calendly | `1e4c909` | tak |
| 6.12 | Karta partnerska Hillyard Grove | `f82af60` | tak |
| 3.12 | Karty projektów jedna pod drugą; nazwy repo, Vercel i folderu ujednolicone | `88b77ab`, `4fdc6ed` | tak |
| 2.12 | Galerie przez `next/image` | `cc07e6a` | tak |
| 1–2.12 | Audyt: 18 poprawek (SEO, 404, zgoda na piksel, kontrast, nagłówki bezpieczeństwa) | `fc95980`…`9882a80` | tak |
| 1.12 | Jasna wersja strony jako jedyna | `d18dac0` | tak |
| 1.12 | HL One wraca do sprzedaży, SOLAYA ukryta, projekt Wellness usunięty | `ed68aee`, `d8d8063` | tak |
| 10.10 | Program partnerski; od 1.12 bez linku w menu i bez indeksowania | `8d1aeda`, `3143322` | tak, tylko z adresu |
| 29.09 | Strona Oasis zamiast prezentacji Canva | `7225ca7` | tak |
| wrzesień | Model finansowy Oasis, newsletter, prawdziwe referencje | `8b0871f`, `21541ec`, `eb7a6e6` | tak |

Pełna historia: `git log` (ponad 220 commitów). Szczegóły audytu: `docs/audyt/2026-12-02-audyt-strony.md`.

## 5. Czego nie ma w repo (do przeniesienia ręcznie)

Samo `git clone` tego nie pobierze.

**Gotowe, ale niezacommitowane:**

| Plik | Co to jest |
|---|---|
| `presentations/assets/podsumowanie-inwestycji-a4.html`, `.pdf`, `podsumowanie-img/` | jednostronicowe podsumowanie dostępnych inwestycji, 22.12 |
| `docs/pisma/` | **poufne:** pisma do inwestorów (szkice z polami do uzupełnienia, przed prawnikiem) i lista płatności z danymi klientów. Nie commitować do publicznego repo |
| `presentations/assets/oasis/koncepcja-uslugi/pakiet-chatgpt-model-3d.zip` | kopia katalogu, który jest w repo; można pominąć |

**Pomijane przez `.gitignore`:**

| Plik | Co to jest |
|---|---|
| `.env.local` | klucze; potrzebny jest `NEWSLETTER_WEBHOOK_KEY` (jest też w Vercel, Production). Wartości przenieść bezpiecznym kanałem |
| `.vercel/` | powiązanie z projektem; odtwarza je `vercel link` |
| `.video-originals/` | 132 MB, oryginały `tour-1..4`: wizualizacje przyszłego projektu, zawsze z podpisem „wizualizacja” |
| `NOWE SOLAYA/` | 164 MB, źródłowe rendery |
| `Aktualizacja budowy 02.09 /` | 6,5 MB, zdjęcia z budowy (nazwa kończy się spacją) |

**Pamięć projektu (poza folderem projektu, trzy miejsca):**

- `~/.claude/projects/-Users-robing-Documents-claude-www-harmonylife-co/memory/`: najnowsza, oferta 50/50 i Hill 2.
- `~/.claude/projects/-Users-robing-Documents-claude-www-harmonylifeco/memory/`: listopad i grudzień, 11 notatek. Wpisy o promocji 5,5 mln są nieaktualne.
- `/Users/robing/Documents/claude/_pamiec/harmonylifeco/`: do października. Wpisy o formularzach i o braku WhatsAppa są nieaktualne.

Zasady marki do tekstów: skill `~/.claude/skills/glos-harmony-life/`.

## 6. Co dalej

### 6.1 Decyzje i odbiory Roberta

1. **Spacer 3D:** publikować? Trasa `/{pl,en,de}/projects/harmony-life-oasis/spacer`. Jest w mapie strony, ale żadna podstrona do niego nie linkuje, więc przed publikacją trzeba dodać przycisk.
2. **Hill 2:** pokazać na stronie willę nr 5 za 11 mln THB? Jeśli tak, poprawić też status w panelu.
3. **Odbiór:** karty projektów w jednej kolumnie (3.12), karta Hillyard Grove i jej kwota USD (6.12), kontakt przez WhatsApp (9.12).
4. **Podsumowanie A4:** podaje Hillyard Grove w promocji od 6,5 mln THB pod klucz, a strona od 6,9 mln. Potwierdzić przed wysyłką.
5. **Pisma do inwestorów:** uzupełnić pola `[DO SPRAWDZENIA]` i dać prawnikowi.

### 6.2 Do prawnika

- Umowa 50/50: brak płatności rat po oddaniu willi, wcześniejsza spłata, moment rejestracji dzierżawy.
- Procenty zwrotu w modelu finansowym Oasis i na `/kampania_1`: są sprzeczne z zasadą „bez procentów bez akceptacji prawnika”.
- Polityka prywatności istnieje tylko po polsku.

### 6.3 Otwarte z audytu

- Adresy Instagram, Facebook i LinkedIn (`SOCIAL_LINKS` puste, ikony ukryte).
- Numer rejestru spółki w dwóch wersjach: `0845567021090` i `08455670210090`.
- Karta faktów HL One: forma własności, okres dzierżawy, wyposażenie w cenie, płatności.
- Nazwiska zespołu na „O nas”.
- Kompresja wideo: `kampania.mp4` 77 MB, `tour-1..4` razem 33 MB, `tour-all.mp4` 10 MB.
- Liczba willi 3-sypialnianych Oasis (strona 4, model 5) i liczba sprzedanych (model 12, panel 25), wg audytu.
- Drobne fakty: punkt 11 sekcji „Decyzje na rano” w raporcie.

### 6.4 Techniczne, bez pośpiechu

- `CALENDLY_URL` w `site.ts` nie jest używany.
- Program partnerski ma dwa niepotwierdzone założenia (te same stawki dla projektów, koniec obsługi na podpisaniu umowy).
- Wg notatek z 3.12 projekt Vercel ma połączenie Git z nieistniejącym repo. Podpięcie właściwego włączy publikację po każdym pushu.
- Trzy szkice PR z innych prac: 3 (wynajem HL One), 4 (Nowa Era), 5 (Harmony Upload). Gałęzi `claude/*` nie scalać do `main`.

## 7. Uruchomienie w nowym miejscu

```bash
git clone https://github.com/HarmonyLifeAsia/harmonylife.co.git
```

```bash
cd harmonylife.co && npm install && npm run dev
```

Potem dodać `.env.local` z `NEWSLETTER_WEBHOOK_KEY` (bez niego nie działa tylko zapis do newslettera) i skopiować pliki z punktu 5.

Sprawdzenie przed publikacją:

```bash
npm run lint && npm run build
```

Publikacja, wyłącznie po słowie Roberta „publikuj” (i po decyzji o spacerze 3D):

```bash
git push origin main && vercel --prod
```

## 8. Zasady, których trzeba pilnować

- Bez push, wdrożenia i zmian w bazach produkcyjnych bez zgody Roberta.
- Język plików i commitów: polski. Treści strony zawsze w PL, EN i DE.
- Żadnych gwarancji ani obietnic zwrotu. Ton spokojny i konkretny, bez „luksusu” i „raju”.
- Referencje tylko prawdziwe, od Roberta. HL One tylko na prawdziwych zdjęciach.
- Listy projektów biorą `visibleProjects`, nie `projects`; liczby projektów nie wpisywać na sztywno.
- Nowy kontakt przez `WhatsAppContact`, nie przez nowy formularz.
- Karty nie przesuwają się po najechaniu; tabele bez przewijania w bok.
- Nazwy plików graficznych bez polskich znaków.
- Ta wersja Next.js różni się od starszych: przed zmianami czytać `node_modules/next/dist/docs/`.
