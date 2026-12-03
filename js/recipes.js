/*
 * PRZEPISY
 * Nowy przepis = nowy obiekt w tej tablicy. Schemat opisany w README.md.
 * W tekście kroku {id-składnika} wstawia przeliczoną ilość tego składnika.
 */
window.RECIPES = [

  /* ------------------------------------------------------------------ */
  {
    id: 'burrito-chipotle',
    name: 'Burrito z kurczakiem chipotle',
    category: 'burgery i wrapy',
    cuisine: 'meksykańska',
    time: 75,
    timeNote: '+ 2–3 h marynowania',
    difficulty: 2,
    servings: 4,
    description: 'Kurczak w dymnej marynacie chipotle, pasta z czarnej fasoli, pieczona papryka, awokado i aksamitny sos jogurtowy, ciasno zwinięte i przypieczone na patelni.',

    ingredients: [
      { id: 'kurczak', group: 'Marynata do kurczaka', name: 'filet z piersi kurczaka', qty: 500, unit: 'g' },
      { id: 'chipotle-m', group: 'Marynata do kurczaka', name: 'papryczki chipotle w sosie adobo', qty: 1.5, unit: 'szt', note: 'wraz z odrobiną sosu' },
      { id: 'czosnek-m', group: 'Marynata do kurczaka', name: 'ząbki czosnku', qty: 2, unit: 'szt' },
      { id: 'limonka-m', group: 'Marynata do kurczaka', name: 'limonka', qty: 0.5, unit: 'szt', note: 'tylko sok' },
      { id: 'oliwa-m', group: 'Marynata do kurczaka', name: 'oliwa z oliwek', qty: 2, unit: 'łyżka' },
      { id: 'kmin-m', group: 'Marynata do kurczaka', name: 'kmin rzymski', qty: 1, unit: 'łyżeczka' },
      { id: 'oregano', group: 'Marynata do kurczaka', name: 'oregano', qty: 1, unit: 'łyżeczka' },
      { id: 'sol-m', group: 'Marynata do kurczaka', name: 'sól', qty: 1, unit: 'łyżeczka' },
      { id: 'pieprz-m', group: 'Marynata do kurczaka', name: 'czarny pieprz', qty: 0.5, unit: 'łyżeczka' },
      { id: 'woda', group: 'Marynata do kurczaka', name: 'zimna woda lub bulion', unit: 'na oko', note: 'kilka łyżek, tyle żeby marynata zrobiła się bardziej płynna' },

      { id: 'majonez', group: 'Sos', name: 'majonez', qty: 1, unit: 'łyżeczka', note: 'mało wyrazisty, nie Kielecki' },
      { id: 'jogurt', group: 'Sos', name: 'jogurt grecki', qty: 3, unit: 'łyżka' },
      { id: 'limonka-s', group: 'Sos', name: 'limonka', qty: 0.5, unit: 'szt', note: 'tylko sok' },
      { id: 'chipotle-s', group: 'Sos', name: 'papryczki chipotle w sosie adobo', qty: 0.5, unit: 'szt' },
      { id: 'miod', group: 'Sos', name: 'miód lub syrop klonowy', qty: 1, unit: 'łyżeczka' },
      { id: 'oliwa-s', group: 'Sos', name: 'oliwa z oliwek', qty: 1, unit: 'łyżka' },

      { id: 'fasola', group: 'Pasta z czarnej fasoli', name: 'czarna fasola z puszki', qty: 400, unit: 'g', note: 'odcedzona i opłukana; można użyć wcześniej ugotowanej' },
      { id: 'czosnek-p', group: 'Pasta z czarnej fasoli', name: 'ząbki czosnku', qty: 1, unit: 'szt', note: 'przeciśnięty przez praskę' },
      { id: 'oliwa-p', group: 'Pasta z czarnej fasoli', name: 'oliwa z oliwek', qty: 1, unit: 'łyżka', note: 'plus odrobina, jeśli pasta wyjdzie za gęsta' },
      { id: 'kmin-p', group: 'Pasta z czarnej fasoli', name: 'kmin rzymski', qty: 0.5, unit: 'łyżeczka' },
      { id: 'sol-p', group: 'Pasta z czarnej fasoli', name: 'sól', unit: 'do smaku' },

      { id: 'tortille', group: 'Dodatki', name: 'duże tortille pszenne', qty: 4, unit: 'szt', note: 'im cieńsze, tym lepiej' },
      { id: 'awokado', group: 'Dodatki', name: 'dojrzałe awokado', qty: 2, unit: 'szt', note: 'pokrojone w kostkę' },
      { id: 'cebula', group: 'Dodatki', name: 'czerwona cebula', qty: 1, unit: 'szt', note: 'pokrojona w plasterki' },
      { id: 'papryka', group: 'Dodatki', name: 'czerwona papryka', qty: 1, unit: 'szt', note: 'pokrojona w paski szerokości około 5 mm' },
      { id: 'kolendra', group: 'Dodatki', name: 'świeża kolendra (doniczka)', qty: 1, unit: 'szt', note: 'cała doniczka starcza na 4 placki' },
      { id: 'ser', group: 'Dodatki', name: 'starty cheddar lub gouda', unit: 'na oko', note: 'opcjonalnie' },
      { id: 'oliwa-d', group: 'Dodatki', name: 'oliwa z oliwek', unit: 'na oko', note: 'do skropienia papryki' },
      { id: 'limonka-d', group: 'Dodatki', name: 'sok z limonki', unit: 'na oko', note: 'do skropienia awokado' },
      { id: 'przyprawy-d', group: 'Dodatki', name: 'sól i świeżo mielony czarny pieprz', unit: 'do smaku', note: 'do papryki' }
    ],

    steps: [
      { text: 'Przekrój filety wzdłuż, tak żeby były o połowę cieńsze.', uses: ['kurczak'] },
      { text: 'Zmiksuj w blenderze lub rozdrabniaczu wszystkie składniki marynaty na gładką, dość płynną, ale lepką masę.', uses: ['chipotle-m', 'czosnek-m', 'limonka-m', 'oliwa-m', 'kmin-m', 'oregano', 'sol-m', 'pieprz-m', 'woda'] },
      { text: 'Wymieszaj kurczaka z marynatą w misce, przykryj i zostaw w temperaturze pokojowej na 2–3 godziny.', uses: ['kurczak'], timer: 10800 },
      { text: 'Na średniej patelni rozgrzej oliwę ({oliwa-p}) na delikatnym ogniu i zeszklij przeciśnięty przez praskę czosnek.', uses: ['oliwa-p', 'czosnek-p'] },
      { text: 'Dodaj odcedzoną i opłukaną czarną fasolę oraz kmin rzymski i smaż, mieszając co chwilę.', uses: ['fasola', 'kmin-p'] },
      { text: 'Przełóż fasolę do rozdrabniacza i zmiksuj na gładką pastę. Jeśli jest zbyt gęsta, dodaj odrobinę oliwy. Dopraw solą.', uses: ['sol-p'] },
      { text: 'Paprykę pokrój w paski szerokości około 5 mm, przełóż do naczynia żaroodpornego, polej odrobiną oliwy, dopraw solą i pieprzem i wymieszaj.', uses: ['papryka', 'oliwa-d', 'przyprawy-d'] },
      { text: 'Wstaw paprykę do piekarnika nagrzanego do 180°C i piecz, aż będzie miękka, ale nie zacznie się rozpadać.', uses: ['papryka'] },
      { text: 'Zmiksuj wszystkie składniki sosu na gładki, aksamitny sos i trzymaj go przykryty w lodówce.', uses: ['majonez', 'jogurt', 'limonka-s', 'chipotle-s', 'miod', 'oliwa-s'] },
      { text: 'Zamarynowanego kurczaka ułóż na ruszcie piekarnika nagrzanego do 200°C i piecz.', uses: ['kurczak'] },
      { text: 'Przewróć kurczaka na drugą stronę i dopiecz.', uses: ['kurczak'] },
      { text: 'Upieczonego kurczaka pokrój w cienkie paseczki i przełóż do miski razem z sosem, który z niego wyciekł — ma w nim pływać.', uses: ['kurczak'] },
      { text: 'Podgrzej lekko tortille na suchej patelni.', uses: ['tortille'] },
      { text: 'Każdy placek posmaruj mniej więcej łyżką pasty z fasoli, a potem układaj kolejno kurczaka, awokado skropione sokiem z limonki, pieczoną paprykę, plasterki czerwonej cebuli, dużo listków kolendry i ewentualnie ser. Skrop kilkoma łyżeczkami sosu.', uses: ['tortille', 'awokado', 'limonka-d', 'cebula', 'kolendra', 'ser'] },
      { text: 'Zwiń burrito szczelnie i podsmaż z każdej strony na suchej patelni na średnim ogniu, aż złapie jasnobrązową skórkę.' },
      { text: 'Zawiń gotowe burrito w folię aluminiową i odczekaj chwilę przed jedzeniem.' }
    ],

    notes: [
      'Autorski przepis.',
      'Kurczak marynuje się 2–3 godziny w temperaturze pokojowej — to czas poza czasem przygotowania, warto zacząć od niego.',
      'Sos można zrobić dzień wcześniej i trzymać przykryty w lodówce.',
      'Tortille kupuj jak największe i jak najcieńsze, inaczej ciężko zawinąć szczelne burrito.'
    ],

    // Szacunek bez opcjonalnego sera.
    nutrition: { kcal: 780, protein: 43, fat: 36, carbs: 71 },

    plating: {
      plate: 'dark',
      plateNote: 'Ciemny, matowy talerz ok. 27 cm – jasna tortilla i zieleń mocno się od niego odcinają.',
      tips: [
        'Tnij po skosie ostrym nożem, jednym ruchem – przekrój z warstwami to cała ozdoba tego dania.',
        'Wysokość: jedna połówka leży, druga się o nią opiera. Dwie leżące obok siebie wyglądają płasko.',
        'Sos na talerzu to akcent, nie kałuża: jedno pociągnięcie i trzy kropki, reszta w środku.',
        'Zostaw co najmniej jedną trzecią talerza pustą i wytrzyj rant przed podaniem.'
      ],
      steps: [
        { text: 'Łyżką sosu chipotle zrób jedno zdecydowane pociągnięcie po lewej stronie talerza. Reszta sosu idzie do środka burrito, nie na talerz.',
          add: [{ el: 'swoosh', x: 22, y: 73, size: 46, color: '#e2975c', rotate: 4 }] },
        { text: 'Przekrój burrito po skosie. Pierwszą połówkę połóż płasko, przekrojem do gościa, lekko poza środkiem talerza.',
          add: [{ el: 'roll', x: 46, y: 52, size: 44, color: '#ead4a6', rotate: 10, fill: ['#c98a4b', '#9bbf5a', '#c8372d'] }] },
        { text: 'Drugą połówkę oprzyj o pierwszą pod kątem – to daje wysokość i pokazuje przekrój z warstwami.',
          add: [{ el: 'roll', x: 60, y: 36, size: 42, color: '#ead4a6', rotate: -36, fill: ['#c98a4b', '#9bbf5a', '#c8372d'] }] },
        { text: 'Trzy kropki sosu malejącej wielkości po przeciwnej stronie i ćwiartka limonki. Nieparzyście, z dużą pustą przestrzenią.',
          add: [{ el: 'dots', x: 27, y: 38, size: 20, color: '#e2975c', count: 3, rotate: -60 },
                { el: 'wedge', x: 76, y: 64, size: 15, color: '#5f9a2a', rotate: -30 }] },
        { text: 'Na koniec kilka listków kolendry na styku połówek. Wytrzyj rant talerza.',
          add: [{ el: 'leaves', x: 54, y: 46, size: 18, color: '#4f9a3d', count: 3, piece: 6.5 }] }
      ]
    }
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'burger-z-czarnej-fasoli',
    name: 'Burgery z czarnej fasoli',
    category: 'burgery i wrapy',
    cuisine: 'amerykańska',
    time: 55,
    difficulty: 2,
    servings: 6,
    description: 'Wegetariańskie kotlety, które nie są papką: fasola podpieczona w piekarniku robi się zwarta i „mięsista”, nerkowce dają chrupnięcie, a feta słone, soczyste kieszonki.',

    ingredients: [
      { id: 'fasola', group: 'Kotlety', name: 'czarna fasola z puszki', qty: 800, unit: 'g', note: '2 puszki, odsączona i opłukana' },
      { id: 'olej-w', group: 'Kotlety', name: 'olej roślinny', qty: 2, unit: 'łyżka', note: 'do podsmażenia warzyw' },
      { id: 'cebula', group: 'Kotlety', name: 'cebula', qty: 1, unit: 'szt', note: 'średnia, drobno posiekana' },
      { id: 'poblano', group: 'Kotlety', name: 'papryka poblano', qty: 1, unit: 'szt', note: 'duża, drobno posiekana; zamiast niej może być zielona papryka' },
      { id: 'czosnek', group: 'Kotlety', name: 'ząbki czosnku', qty: 3, unit: 'szt', note: 'posiekane' },
      { id: 'chipotle', group: 'Kotlety', name: 'papryczki chipotle w sosie adobo', qty: 1, unit: 'szt', note: 'drobno posiekana' },
      { id: 'adobo', group: 'Kotlety', name: 'sos adobo z puszki chipotle', qty: 1, unit: 'łyżeczka' },
      { id: 'nerkowce', group: 'Kotlety', name: 'prażone orzechy nerkowca', qty: 100, unit: 'g' },
      { id: 'feta', group: 'Kotlety', name: 'feta lub cotija', qty: 75, unit: 'g', note: 'drobno pokruszona' },
      { id: 'panko', group: 'Kotlety', name: 'bułka panko', qty: 45, unit: 'g' },
      { id: 'jajko', group: 'Kotlety', name: 'jajko', qty: 1, unit: 'szt', note: 'duże' },
      { id: 'majonez', group: 'Kotlety', name: 'majonez', qty: 2, unit: 'łyżka' },
      { id: 'przyprawy', group: 'Kotlety', name: 'sól i świeżo mielony czarny pieprz', unit: 'do smaku' },
      { id: 'olej-s', group: 'Kotlety', name: 'olej roślinny', qty: 2, unit: 'łyżka', note: 'do smażenia kotletów' },

      { id: 'bulki', group: 'Do podania', name: 'solidne bułki do burgerów', qty: 6, unit: 'szt', note: 'podpieczone' },
      { id: 'ser', group: 'Do podania', name: 'ser w plastrach', unit: 'na oko', note: 'opcjonalnie: pepper jack, cheddar albo inny dobrze się topiący' },
      { id: 'sosy', group: 'Do podania', name: 'sosy', unit: 'na oko', note: 'np. majonez chipotle, ketchup, musztarda' },
      { id: 'dodatki', group: 'Do podania', name: 'dodatki', unit: 'na oko', note: 'np. szatkowana sałata, cebula, ogórki konserwowe' }
    ],

    steps: [
      { text: 'Nagrzej piekarnik do 175°C. Rozsyp fasolę jedną warstwą na blasze wyłożonej folią i piecz około 20 minut, aż większość ziaren popęka, a skórki zaczną chrupać. Wyjmij i lekko przestudź.', uses: ['fasola'], timer: 1200 },
      { text: 'W tym czasie rozgrzej olej ({olej-w}) na średniej patelni na dość mocnym ogniu. Wrzuć cebulę i paprykę i smaż około 5 minut, często mieszając, aż zmiękną.', uses: ['olej-w', 'cebula', 'poblano'], timer: 300 },
      { text: 'Dodaj czosnek i smaż około 2 minut, cały czas mieszając.', uses: ['czosnek'], timer: 120 },
      { text: 'Dorzuć chipotle z sosem adobo, smaż jeszcze 30 sekund i przełóż wszystko do dużej miski.', uses: ['chipotle', 'adobo'], timer: 30 },
      { text: 'Nerkowce posiekaj pulsacyjnie w malakserze (około 12 krótkich impulsów) na kawałki nie większe niż 1 cm. Przesyp do miski z warzywami.', uses: ['nerkowce'] },
      { text: 'Przestudzoną fasolę przełóż do malaksera razem z fetą i rozdrobnij pulsacyjnie z grubsza — największe kawałki mają mieć mniej więcej ⅓ ziarna. Przełóż do miski.', uses: ['fasola', 'feta'] },
      { text: 'Dodaj panko, jajko i majonez, dopraw solą i pieprzem. Wymieszaj dłońmi delikatnie, ale dokładnie.', uses: ['panko', 'jajko', 'majonez', 'przyprawy'] },
      { text: 'Uformuj kotlety o średnicy bułek (z porcji bazowej wychodzi 6–8).' },
      { text: 'Rozgrzej łyżkę oleju na dużej patelni na średnim ogniu. Smaż kotlety partiami, najwyżej 4 naraz, około 5 minut, aż spód będzie mocno zrumieniony i chrupiący.', uses: ['olej-s'], timer: 300 },
      { text: 'Ostrożnie przewróć i smaż kolejne 5 minut. Jeśli chcesz ser, połóż go teraz, żeby zdążył się roztopić. Gotowe kotlety trzymaj w piekarniku nagrzanym do 90°C, aż usmażysz resztę.', uses: ['ser'], timer: 300 },
      { text: 'Posmaruj obie połówki bułek sosami, dołóż dodatki, włóż kotlety i podawaj od razu.', uses: ['bulki', 'sosy', 'dodatki'] }
    ],

    notes: [
      'Źródło: J. Kenji López-Alt, Serious Eats („Really Awesome Black Bean Burgers”); miary przeliczone z amerykańskich.',
      'Smaż na średnim ogniu, nie mocnym — inaczej kotlet spali się z wierzchu, a jajko w środku zostanie surowe.',
      'Na grillu: posmaruj kotlety olejem i piecz po 3–5 minut z każdej strony nad umiarkowanym żarem.',
      'Masę można trzymać w szczelnym pojemniku w lodówce do 3 dni. Uformowane kotlety da się zamrozić na 3 miesiące; przed smażeniem rozmrażaj godzinę w temperaturze pokojowej.'
    ],

    // Szacunek: kotlet z bułką, bez opcjonalnego sera, sosów i dodatków.
    nutrition: { kcal: 585, protein: 20, fat: 26, carbs: 67 },

    plating: {
      plate: 'board',
      plateNote: 'Deska drewniana – ciepłe drewno pasuje do rustykalnego charakteru burgera.',
      tips: [
        'W burgerze wysokość jest zaletą: składaj go wysoko i zepnij wykałaczką, jeśli się chwieje.',
        'Sos podawaj osobno w kokilce, żeby bułka nie rozmiękła i deska została czysta.',
        'Dodatki w nieparzystej liczbie: trzy plastry ogórka, trzy krążki cebuli.',
        'Burger poza środkiem, jedna trzecia deski pusta.'
      ],
      steps: [
        { text: 'Kokilkę z majonezem chipotle postaw w prawym dolnym rogu deski. Sos osobno, żeby bułka nie rozmiękła.',
          add: [{ el: 'ramekin', x: 76, y: 64, size: 17, color: '#e59a5c' }] },
        { text: 'Burgera postaw po lewej, poza środkiem. Sałata ma wystawać spod bułki nieregularną falbanką.',
          add: [{ el: 'bun', x: 38, y: 50, size: 40, color: '#c98b4a', under: '#86b84c' }] },
        { text: 'Trzy plastry ogórka konserwowego ułóż w wachlarz obok – kwaśny, zielony kontrapunkt.',
          add: [{ el: 'slices', x: 72, y: 38, size: 20, color: '#7f9e33', count: 3, rotate: 20, piece: 4.5 }] },
        { text: 'Kilka krążków czerwonej cebuli przy burgerze dla koloru. Deska ma zostać w jednej trzeciej pusta.',
          add: [{ el: 'rounds', x: 60, y: 68, size: 9, color: '#a2477a', count: 3, piece: 3.2 }] }
      ]
    }
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'tajska-salatka-z-ogorkow',
    name: 'Tajska sałatka z ogórków',
    category: 'sałatki',
    cuisine: 'tajska',
    time: 25,
    difficulty: 1,
    servings: 4,
    description: 'Zgniecione ogórki gruntowe w ostro-kwaśnym sosie z octu ryżowego, czosnku, imbiru i chili. Szybki, chrupiący dodatek do dań z grilla i ryżu.',

    ingredients: [
      { id: 'ogorki', group: 'Sałatka', name: 'ogórki gruntowe', qty: 5, unit: 'szt' },
      { id: 'sol', group: 'Sałatka', name: 'sól', qty: 1, unit: 'szczypta' },
      { id: 'cebula', group: 'Sałatka', name: 'czerwona cebula', qty: 1, unit: 'szt', note: 'pokrojona w bardzo cienkie piórka' },
      { id: 'chili', group: 'Sałatka', name: 'papryczka chili', qty: 1, unit: 'szt', note: 'pokrojona w drobne talarki' },
      { id: 'kolendra', group: 'Sałatka', name: 'posiekana kolendra', qty: 2, unit: 'łyżka' },
      { id: 'sezam', group: 'Sałatka', name: 'nasiona sezamu', qty: 2, unit: 'łyżeczka' },

      { id: 'pasta', group: 'Sos', name: 'pasta czosnkowo-imbirowo-chili', qty: 2, unit: 'łyżka' },
      { id: 'ocet', group: 'Sos', name: 'ocet ryżowy', qty: 4, unit: 'łyżka' },
      { id: 'ostrygowy', group: 'Sos', name: 'sos ostrygowy', qty: 1, unit: 'łyżka' },
      { id: 'cukier', group: 'Sos', name: 'cukier', qty: 1, unit: 'łyżeczka' }
    ],

    steps: [
      { text: 'Ogórki lekko zgnieć płaską stroną noża, a potem pokrój w nieregularne kawałki.', uses: ['ogorki'] },
      { text: 'Posól ogórki i odstaw na 15 minut, żeby puściły wodę.', uses: ['sol'], timer: 900 },
      { text: 'Odlej wodę, która zebrała się w misce.' },
      { text: 'Wymieszaj składniki sosu, aż cukier się rozpuści.', uses: ['pasta', 'ocet', 'ostrygowy', 'cukier'] },
      { text: 'Połącz ogórki z cebulą, chili, kolendrą i sezamem.', uses: ['ogorki', 'cebula', 'chili', 'kolendra', 'sezam'] },
      { text: 'Zalej całość sosem i wymieszaj.' }
    ],

    notes: [
      'Źródło: blog „Ugotujmy coś!” (igcutd.blogspot.com).',
      'W oryginale nie ma liczby porcji — przyjąłem 4 porcje jako dodatek.'
    ],

    nutrition: { kcal: 55, protein: 2, fat: 1, carbs: 10 },

    plating: {
      plate: 'bowl',
      plateNote: 'Płytka miska, najlepiej biała lub jasnoszara – zieleń ogórka gra pierwsze skrzypce.',
      tips: [
        'Układaj w górę, nie wszerz: luźny kopiec na środku wygląda lepiej niż sałatka rozgarnięta po całej misce.',
        'Sos na dno, dodatki na wierzch – kolory cebuli, chili i kolendry mają być widoczne, a nie utopione.',
        'Rant miski zostaw czysty; to on robi pustą przestrzeń wokół dania.',
        'Sezam i kolendra na sam koniec, tuż przed podaniem.'
      ],
      steps: [
        { text: 'Wlej sos na dno miski, żeby zebrał się pod sałatką, a nie zalewał jej z góry.',
          add: [{ el: 'pool', x: 50, y: 52, size: 40, color: '#b8692a' }] },
        { text: 'Ogórki ułóż w luźny kopiec na środku, nie rozgarniaj na płasko. Wysokość robi różnicę.',
          add: [{ el: 'pieces', x: 50, y: 51, size: 34, color: '#8fbf5a', count: 11, piece: 7 }] },
        { text: 'Piórka czerwonej cebuli i talarki chili rozłóż z wierzchu – fiolet i czerwień na zielonym.',
          add: [{ el: 'rounds', x: 50, y: 50, size: 34, color: '#a2477a', count: 5, piece: 4 },
                { el: 'rounds', x: 50, y: 52, size: 30, color: '#d5382c', count: 5, piece: 1.8 }] },
        { text: 'Kolendrę połóż w całych listkach, nie siekaną w pył.',
          add: [{ el: 'leaves', x: 50, y: 50, size: 34, color: '#3f8f35', count: 5, piece: 7.5 }] },
        { text: 'Sezam syp z wysokości, tuż przed podaniem, żeby został chrupiący.',
          add: [{ el: 'sprinkle', x: 50, y: 51, size: 42, color: '#c9a25a', count: 27, piece: 1.1 }] }
      ]
    }
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'brownie-z-brazowym-maslem',
    name: 'Brownie z brązowym masłem',
    category: 'ciasta',
    cuisine: 'amerykańska',
    time: 55,
    timeNote: '+ 1,5 h studzenia',
    difficulty: 2,
    servings: 16,
    image: 'img/brownie.webp',
    description: 'Bardzo czekoladowe, wilgotne brownie z błyszczącą, popękaną skórką. Brązowe masło daje orzechową nutę, odrobina espresso podbija smak czekolady, a płatki soli równoważą słodycz.',

    ingredients: [
      { id: 'maslo', group: 'Masa czekoladowa', name: 'masło solone', qty: 226, unit: 'g' },
      { id: 'kakao', group: 'Masa czekoladowa', name: 'kakao holenderskie (alkalizowane), niesłodzone', qty: 48, unit: 'g' },
      { id: 'espresso', group: 'Masa czekoladowa', name: 'kawa rozpuszczalna espresso', qty: 0.5, unit: 'łyżeczka', note: 'opcjonalnie' },
      { id: 'czekolada', group: 'Masa czekoladowa', name: 'gorzka czekolada', qty: 170, unit: 'g', note: 'posiekana albo w dropsach' },
      { id: 'oliwa', group: 'Masa czekoladowa', name: 'oliwa z oliwek', qty: 2, unit: 'łyżka' },

      { id: 'jajko', group: 'Ciasto', name: 'jajko', qty: 3, unit: 'szt', note: 'w temperaturze pokojowej' },
      { id: 'cukier-br', group: 'Ciasto', name: 'cukier brązowy', qty: 180, unit: 'g' },
      { id: 'cukier', group: 'Ciasto', name: 'cukier', qty: 150, unit: 'g' },
      { id: 'wanilia', group: 'Ciasto', name: 'pasta lub ekstrakt waniliowy', qty: 2, unit: 'łyżeczka' },
      { id: 'maka', group: 'Ciasto', name: 'mąka pszenna', qty: 65, unit: 'g' },
      { id: 'sol', group: 'Ciasto', name: 'sól', qty: 0.5, unit: 'łyżeczka' },
      { id: 'dropsy', group: 'Ciasto', name: 'dropsy czekoladowe', qty: 150, unit: 'g', note: 'np. pół na pół gorzkie i deserowe' },

      { id: 'sol-pl', group: 'Do posypania', name: 'płatki soli morskiej', unit: 'na oko', note: 'opcjonalnie' }
    ],

    steps: [
      { text: 'Nagrzej piekarnik do 175°C. Formę 20 × 20 cm natłuść i wyłóż papierem do pieczenia. Na cieńsze i bardziej chrupiące brownie użyj formy 23 × 23 cm.' },
      { text: 'Masło roztop w rondelku na dość mocnym ogniu i rumień, cały czas mieszając, przez 5–8 minut. Po około 2 minutach zacznie się pienić; mieszaj szpatułką, żeby osad na dnie się nie przypalił, aż zrobi się brązowy.', uses: ['maslo'], timer: 300 },
      { text: 'Gdy masło jest głęboko bursztynowe i pachnie orzechami, zmniejsz ogień i od razu wsyp kakao i kawę. Szybko wymieszaj – gorące masło wydobędzie z nich smak.', uses: ['kakao', 'espresso'] },
      { text: 'Zdejmij rondelek z ognia i odstaw na 1 minutę.', timer: 60 },
      { text: 'Wmieszaj czekoladę i oliwę, aż masa będzie gładka. Odstaw do przestudzenia, a w tym czasie przygotuj resztę ciasta.', uses: ['czekolada', 'oliwa'] },
      { text: 'W dużej misce ubijaj jajka z oboma cukrami trzepaczką albo mikserem przez 5–7 minut, aż cukier się rozpuści, a masa będzie pienista. Rozetrzyj odrobinę między palcami – ma być gładka, bez kryształków.', uses: ['jajko', 'cukier-br', 'cukier'], timer: 300 },
      { text: 'Dodaj wanilię i wymieszaj.', uses: ['wanilia'] },
      { text: 'Wlej przestudzoną masę czekoladową (może być jeszcze lekko ciepła) i mieszaj, aż wszystko się połączy.' },
      { text: 'Delikatnie wmieszaj mąkę i sól, a na koniec dropsy czekoladowe.', uses: ['maka', 'sol', 'dropsy'] },
      { text: 'Przelej ciasto do formy i wyrównaj.' },
      { text: 'Piecz na środkowej półce w 175°C przez 30–35 minut. Brownie jest gotowe, gdy wierzch błyszczy i pęka, brzegi są ścięte, a środek ledwo drży. Patyczek wbity w środek wyjdzie z grudkami ciasta – tak ma być.', timer: 1800 },
      { text: 'Postaw formę na kratce i studź co najmniej 1,5 godziny.', timer: 5400 },
      { text: 'Pokrój ostrym nożem na 9–16 kawałków, przepłukując nóż gorącą wodą między cięciami. Jeśli chcesz, posyp płatkami soli.', uses: ['sol-pl'] }
    ],

    notes: [
      'Przepis przesłany jako zrzut ekranu; miary przeliczone z amerykańskich, temperatura z 350°F.',
      'Minutnik pieczenia ustawiony na dolną granicę (30 min) – wtedy sprawdź, czy brownie jest gotowe.',
      'Brownie ostatecznie tężeje dopiero w czasie studzenia, więc nie krój go na ciepło.',
      'Wartości odżywcze liczone na 1 z 16 kawałków; przy 9 kawałkach jeden ma około 610 kcal.'
    ],

    // Szacunek na 1/16 blachy, z dropsami, bez płatków soli.
    nutrition: { kcal: 345, protein: 4, fat: 22, carbs: 36 }
  }

];
