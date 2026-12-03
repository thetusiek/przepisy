# Przepisy

Lokalna strona z przepisami. Otwórz `index.html` dwuklikiem – bez serwera, bez instalacji.
Żeby mieć ją na telefonie, wrzuć cały folder na GitHub Pages.

## Pliki

| Plik | Co robi |
| --- | --- |
| `index.html` | jedyna strona |
| `css/style.css` | wygląd, motyw jasny/ciemny |
| `js/recipes.js` | **przepisy – jedyny plik, który się zmienia** |
| `js/units.js` | przeliczanie porcji i jednostek |
| `js/app.js` | strona główna, wyszukiwarka, filtry, ulubione |
| `js/recipe.js` | widok przepisu, kalkulator, wartości odżywcze |
| `js/cook.js` | tryb gotowania |
| `js/plating.js` | schematy podania |
| `js/shopping.js` | lista zakupów |
| `plating-podglad.html` | katalog elementów platingu (strona pomocnicza) |
| `img/` | opcjonalne zdjęcia |

## Dodanie przepisu

Dopisz obiekt do tablicy w `js/recipes.js`:

```js
{
  id: 'tajska-salatka',            // unikalny, małe litery i myślniki (trafia do adresu)
  name: 'Tajska sałatka z ogórków',
  category: 'sałatki',             // nowa nazwa = nowa sekcja na stronie głównej
  cuisine: 'tajska',               // osobny tag
  time: 25,                        // minuty
  timeNote: '+ 2 h chłodzenia',    // opcjonalnie: czas bierny
  difficulty: 1,                   // 1 łatwy, 2 średni, 3 trudny
  servings: 4,                     // porcje bazowe
  description: 'Krótki opis.',
  image: 'img/salatka.jpg',        // opcjonalnie

  ingredients: [
    { id: 'ogorki', name: 'ogórki gruntowe', qty: 5, unit: 'szt' },
    { id: 'ocet', name: 'ocet ryżowy', qty: 4, unit: 'łyżka', group: 'Sos', note: 'opcjonalna uwaga' },
    { id: 'sol', name: 'sól', unit: 'do smaku' }
  ],

  steps: [
    { text: 'Posól ogórki i odstaw.', uses: ['ogorki', 'sol'], timer: 900 },   // timer w sekundach
    { text: 'Wlej ocet ({ocet}) i wymieszaj.', uses: ['ocet'] }                // {id} = przeliczona ilość
  ],

  notes: ['Dowolne uwagi.'],

  nutrition: { kcal: 55, protein: 2, fat: 1, carbs: 10 },   // na porcję, szacunkowo

  plating: { /* opcjonalnie – patrz niżej */ }
}
```

## Plating (opcjonalnie)

Zakładka „Plating” pojawia się tylko przy przepisach, które mają pole `plating`.
To schemat z góry w stylu szkicu szefa kuchni: pokazuje, co gdzie położyć i w jakiej kolejności.

```js
plating: {
  plate: 'dark',                         // flat | rim | bowl | dark | board
  plateNote: 'Ciemny, matowy talerz…',   // dobór naczynia
  tips: ['Zasada 1', 'Zasada 2'],
  steps: [
    { text: 'Pociągnięcie sosu po lewej.',
      add: [{ el: 'swoosh', x: 22, y: 73, size: 46, color: '#e2975c', rotate: 4 }] },
    { text: 'Trzy kropki i limonka.',
      add: [{ el: 'dots', x: 27, y: 38, size: 20, color: '#e2975c', count: 3 },
            { el: 'wedge', x: 76, y: 64, size: 15, color: '#5f9a2a' }] }
  ]
}
```

- Współrzędne `x`, `y` i `size` są w skali 0–100; środek talerza to 50,50, a godzina 6 (dół) to strona gościa.
- Elementy (`el`): `pool` plama sosu, `swoosh` pociągnięcie łyżką, `dots` kropki, `ring` okrąg, `drizzle` zygzak,
  `mound` kopczyk, `nest` gniazdo makaronu, `slices` plastry, `pieces` kawałki (`shape: 'strip' | 'cube'`),
  `rounds` krążki, `sprinkle` posypka, `leaves` listki, `bun` burger z góry (`under` = kolor sałaty),
  `roll` połówka burrito (`fill` = kolory nadzienia), `ramekin` kokilka, `wedge` ćwiartka cytrusa.
- Wspólne parametry: `color`, `rotate` (stopnie), `count` (liczba sztuk), `piece` (wielkość pojedynczej sztuki).
- Numer kroku ustawia się sam; kąt można wymusić przez `mark: 45` w kroku albo wyłączyć przez `mark: false`.
- Katalog wszystkich naczyń i elementów: otwórz `plating-podglad.html`.

## Jednostki i skalowanie

- Jednostki: `g`, `kg`, `ml`, `l`, `łyżeczka`, `łyżka`, `szczypta`, `szt`, `na oko`, `do smaku`.
- `szczypta`, `na oko`, `do smaku` oraz składniki bez `qty` nie skalują się.
  Każdy inny składnik można zablokować przez `scale: false`.
- Sztuki zaokrąglają się do ½, łyżki i łyżeczki do ¼, gramy i mililitry do 5/10/50.
- 1000 g pokazuje się jako 1 kg, 1000 ml jako 1 l.
- `group` dzieli składniki na sekcje (np. „Sos”); składniki z tej samej grupy trzymaj obok siebie.
- `uses` w kroku to lista `id` składników potrzebnych w tym kroku (używa jej tryb gotowania).

## Wartości odżywcze

`nutrition` to wartości **na jedną porcję**: kcal oraz białko, tłuszcze i węglowodany w gramach.
Są szacunkowe, liczone ze składników, dlatego strona oznacza je znakiem „≈”.

## Co zapisuje przeglądarka

Ulubione, motyw, wybrana liczba porcji i lista zakupów (przepisy oraz odhaczone pozycje) – w `localStorage`, tylko na tym urządzeniu.

## Lista zakupów

Składniki o tej samej nazwie łączą się w jedną pozycję, więc w różnych przepisach nazywaj ten sam produkt tak samo
(np. zawsze „oliwa z oliwek”). Gramy sumują się z kilogramami, mililitry z litrami; łyżki, łyżeczki i sztuki osobno.
