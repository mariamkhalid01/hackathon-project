import type {Article, GenderPattern, VocabularyEntry} from '@/types/vocabulary';

/**
 * Curated starter vocabulary. Everyday objects only, each checked by hand.
 * Example sentences keep the noun in the nominative singular so the article
 * shown is always the one the learner is memorising.
 */

type Text = [word: string, example: string, context?: string];

interface Extra {
  plural?: string;
  base?: [Article, string];
  alsoAccepted?: Article[];
}

function word(
  id: string,
  article: Article,
  german: string,
  pattern: GenderPattern,
  example: string,
  en: Text,
  ar: Text,
  extra: Extra = {},
): VocabularyEntry {
  return {
    id,
    german,
    article,
    pattern,
    example,
    translations: {
      en: {word: en[0], example: en[1], context: en[2]},
      ar: {word: ar[0], example: ar[1], context: ar[2]},
    },
    plural: extra.plural,
    alsoAccepted: extra.alsoAccepted,
    base: extra.base && {article: extra.base[0], german: extra.base[1]},
  };
}

export const WORDS: readonly VocabularyEntry[] = [
  // Furniture and the home
  word('tisch', 'der', 'Tisch', 'oneSyllable', 'Der Tisch ist aus Holz.',
    ['table', 'The table is made of wood.'], ['طاولة', 'الطاولة مصنوعة من الخشب.'], {plural: 'Tische'}),
  word('stuhl', 'der', 'Stuhl', 'oneSyllable', 'Der Stuhl ist bequem.',
    ['chair', 'The chair is comfortable.'], ['كرسي', 'الكرسي مريح.'], {plural: 'Stühle'}),
  word('sofa', 'das', 'Sofa', 'loanword', 'Das Sofa ist sehr weich.',
    ['sofa', 'The sofa is very soft.'], ['أريكة', 'الأريكة ناعمة جدًا.'], {plural: 'Sofas'}),
  word('bett', 'das', 'Bett', 'oneSyllableException', 'Das Bett ist zu klein.',
    ['bed', 'The bed is too small.'], ['سرير', 'السرير صغير جدًا.'], {plural: 'Betten'}),
  word('bank', 'die', 'Bank', 'oneSyllableException', 'Die Bank steht im Park.',
    ['bench', 'The bench is in the park.'], ['مقعد طويل', 'المقعد الطويل في الحديقة.'], {plural: 'Bänke'}),
  word('teppich', 'der', 'Teppich', 'endingIch', 'Der Teppich liegt vor dem Sofa.',
    ['rug', 'The rug is in front of the sofa.'], ['سجادة', 'السجادة أمام الأريكة.'], {plural: 'Teppiche'}),
  word('lampe', 'die', 'Lampe', 'endingE', 'Die Lampe ist an.',
    ['lamp', 'The lamp is on.'], ['مصباح', 'المصباح مضاء.'], {plural: 'Lampen'}),
  word('fenster', 'das', 'Fenster', 'endingErException', 'Das Fenster ist offen.',
    ['window', 'The window is open.'], ['نافذة', 'النافذة مفتوحة.'], {plural: 'Fenster'}),
  word('tuer', 'die', 'Tür', 'oneSyllableException', 'Die Tür ist geschlossen.',
    ['door', 'The door is closed.'], ['باب', 'الباب مغلق.'], {plural: 'Türen'}),
  word('bild', 'das', 'Bild', 'oneSyllableException', 'Das Bild hängt an der Wand.',
    ['picture', 'The picture is hanging on the wall.'], ['صورة', 'الصورة معلقة على الحائط.'], {plural: 'Bilder'}),
  word('uhr', 'die', 'Uhr', 'oneSyllableException', 'Die Uhr geht falsch.',
    ['clock', 'The clock is wrong.'], ['ساعة', 'الساعة غير مضبوطة.'], {plural: 'Uhren'}),
  word('wecker', 'der', 'Wecker', 'endingEr', 'Der Wecker klingelt um sieben Uhr.',
    ['alarm clock', 'The alarm clock rings at seven o’clock.'], ['منبّه', 'يرن المنبّه في الساعة السابعة.'], {plural: 'Wecker'}),
  word('vase', 'die', 'Vase', 'endingE', 'Die Vase ist leer.',
    ['vase', 'The vase is empty.'], ['مزهرية', 'المزهرية فارغة.'], {plural: 'Vasen'}),
  word('pflanze', 'die', 'Pflanze', 'endingE', 'Die Pflanze braucht Wasser.',
    ['plant', 'The plant needs water.'], ['نبتة', 'النبتة تحتاج إلى الماء.'], {plural: 'Pflanzen'}),

  // Kitchen and bathroom
  word('tasse', 'die', 'Tasse', 'endingE', 'Die Tasse ist noch heiß.',
    ['cup', 'The cup is still hot.', 'with a handle'], ['فنجان', 'الفنجان ما زال ساخنًا.', 'بمقبض'], {plural: 'Tassen'}),
  word('becher', 'der', 'Becher', 'endingEr', 'Der Becher ist aus Papier.',
    ['tumbler', 'The tumbler is made of paper.', 'tall, usually no handle'], ['كوب', 'الكوب مصنوع من الورق.', 'طويل، وغالبًا بلا مقبض'], {plural: 'Becher'}),
  word('flasche', 'die', 'Flasche', 'endingE', 'Die Flasche ist voll.',
    ['bottle', 'The bottle is full.'], ['زجاجة', 'الزجاجة ممتلئة.'], {plural: 'Flaschen'}),
  word('weinglas', 'das', 'Weinglas', 'compound', 'Das Weinglas steht auf dem Tisch.',
    ['wine glass', 'The wine glass is on the table.', 'with a stem'], ['كأس بساق', 'الكأس على الطاولة.', 'للمشروبات، بساق طويلة'], {plural: 'Weingläser', base: ['das', 'Glas']}),
  word('glas', 'das', 'Glas', 'oneSyllableException', 'Das Glas ist sauber.',
    ['glass', 'The glass is clean.', 'any drinking glass'], ['كأس', 'الكأس نظيفة.', 'أي كأس للشرب'], {plural: 'Gläser'}),
  word('schuessel', 'die', 'Schüssel', 'endingEl', 'Die Schüssel ist groß.',
    ['bowl', 'The bowl is big.'], ['وعاء', 'الوعاء كبير.'], {plural: 'Schüsseln'}),
  word('loeffel', 'der', 'Löffel', 'cutlery', 'Der Löffel liegt neben der Tasse.',
    ['spoon', 'The spoon is next to the cup.'], ['ملعقة', 'الملعقة بجانب الفنجان.'], {plural: 'Löffel'}),
  word('gabel', 'die', 'Gabel', 'cutlery', 'Die Gabel liegt links.',
    ['fork', 'The fork is on the left.'], ['شوكة', 'الشوكة على اليسار.'], {plural: 'Gabeln'}),
  word('messer', 'das', 'Messer', 'cutlery', 'Das Messer ist scharf.',
    ['knife', 'The knife is sharp.'], ['سكين', 'السكين حاد.'], {plural: 'Messer'}),
  word('kuehlschrank', 'der', 'Kühlschrank', 'compound', 'Der Kühlschrank ist fast leer.',
    ['fridge', 'The fridge is almost empty.'], ['ثلاجة', 'الثلاجة شبه فارغة.'], {plural: 'Kühlschränke', base: ['der', 'Schrank']}),
  word('backofen', 'der', 'Backofen', 'compound', 'Der Backofen ist heiß.',
    ['oven', 'The oven is hot.'], ['فرن', 'الفرن ساخن.'], {plural: 'Backöfen', base: ['der', 'Ofen']}),
  word('mikrowelle', 'die', 'Mikrowelle', 'compound', 'Die Mikrowelle ist kaputt.',
    ['microwave', 'The microwave is broken.'], ['ميكروويف', 'الميكروويف معطل.'], {plural: 'Mikrowellen', base: ['die', 'Welle']}),
  word('toaster', 'der', 'Toaster', 'endingEr', 'Der Toaster ist neu.',
    ['toaster', 'The toaster is new.'], ['محمصة خبز', 'محمصة الخبز جديدة.'], {plural: 'Toaster'}),
  word('spuele', 'die', 'Spüle', 'endingE', 'Die Spüle ist voll.',
    ['kitchen sink', 'The kitchen sink is full.', 'in the kitchen'], ['حوض المطبخ', 'حوض المطبخ ممتلئ.', 'في المطبخ'], {plural: 'Spülen'}),
  word('waschbecken', 'das', 'Waschbecken', 'compound', 'Das Waschbecken ist im Bad.',
    ['washbasin', 'The washbasin is in the bathroom.', 'in the bathroom'], ['مغسلة', 'المغسلة في الحمّام.', 'في الحمّام'], {plural: 'Waschbecken', base: ['das', 'Becken']}),
  word('toilette', 'die', 'Toilette', 'endingE', 'Die Toilette ist frei.',
    ['toilet', 'The toilet is free.'], ['مرحاض', 'المرحاض شاغر.'], {plural: 'Toiletten'}),
  word('zahnbuerste', 'die', 'Zahnbürste', 'compound', 'Die Zahnbürste ist grün.',
    ['toothbrush', 'The toothbrush is green.'], ['فرشاة أسنان', 'فرشاة الأسنان خضراء.'], {plural: 'Zahnbürsten', base: ['die', 'Bürste']}),

  // Food
  word('apfel', 'der', 'Apfel', 'fruitException', 'Der Apfel ist rot.',
    ['apple', 'The apple is red.'], ['تفاحة', 'التفاحة حمراء.'], {plural: 'Äpfel'}),
  word('banane', 'die', 'Banane', 'fruit', 'Die Banane ist reif.',
    ['banana', 'The banana is ripe.'], ['موزة', 'الموزة ناضجة.'], {plural: 'Bananen'}),
  word('orange', 'die', 'Orange', 'fruit', 'Die Orange ist süß.',
    ['orange', 'The orange is sweet.'], ['برتقالة', 'البرتقالة حلوة.'], {plural: 'Orangen'}),
  word('karotte', 'die', 'Karotte', 'endingE', 'Die Karotte ist frisch.',
    ['carrot', 'The carrot is fresh.'], ['جزرة', 'الجزرة طازجة.'], {plural: 'Karotten'}),
  word('kuchen', 'der', 'Kuchen', 'endingEn', 'Der Kuchen schmeckt gut.',
    ['cake', 'The cake tastes good.'], ['كعكة', 'الكعكة لذيذة.'], {plural: 'Kuchen'}),
  word('pizza', 'die', 'Pizza', 'endingA', 'Die Pizza ist fertig.',
    ['pizza', 'The pizza is ready.'], ['بيتزا', 'البيتزا جاهزة.'], {plural: 'Pizzas'}),
  word('broetchen', 'das', 'Brötchen', 'endingChen', 'Das Brötchen ist noch warm.',
    ['bread roll', 'The bread roll is still warm.'], ['خبز صغير', 'الخبز الصغير ما زال دافئًا.'], {plural: 'Brötchen'}),

  // Technology
  word('laptop', 'der', 'Laptop', 'bothArticles', 'Der Laptop ist ziemlich alt.',
    ['laptop', 'The laptop is quite old.'], ['حاسوب محمول', 'الحاسوب المحمول قديم إلى حد ما.'], {plural: 'Laptops', alsoAccepted: ['das']}),
  word('handy', 'das', 'Handy', 'loanword', 'Das Handy klingelt.',
    ['mobile phone', 'The mobile phone is ringing.'], ['هاتف محمول', 'الهاتف المحمول يرن.'], {plural: 'Handys'}),
  word('fernseher', 'der', 'Fernseher', 'endingEr', 'Der Fernseher ist aus.',
    ['television', 'The television is off.', 'the TV set'], ['تلفاز', 'التلفاز مطفأ.', 'جهاز التلفاز'], {plural: 'Fernseher'}),
  word('bildschirm', 'der', 'Bildschirm', 'compound', 'Der Bildschirm ist hell.',
    ['screen', 'The screen is bright.', 'a computer monitor'], ['شاشة', 'الشاشة ساطعة.', 'شاشة حاسوب'], {plural: 'Bildschirme', base: ['der', 'Schirm']}),
  word('fernbedienung', 'die', 'Fernbedienung', 'endingUng', 'Die Fernbedienung ist weg.',
    ['remote control', 'The remote control is gone.'], ['جهاز تحكم عن بُعد', 'جهاز التحكم عن بُعد اختفى.'], {plural: 'Fernbedienungen'}),
  word('tastatur', 'die', 'Tastatur', 'endingUr', 'Die Tastatur ist leise.',
    ['keyboard', 'The keyboard is quiet.'], ['لوحة مفاتيح', 'لوحة المفاتيح هادئة.'], {plural: 'Tastaturen'}),
  word('maus', 'die', 'Maus', 'oneSyllableException', 'Die Maus liegt neben der Tastatur.',
    ['computer mouse', 'The mouse is next to the keyboard.'], ['فأرة الحاسوب', 'الفأرة بجانب لوحة المفاتيح.'], {plural: 'Mäuse'}),

  // Things you carry
  word('rucksack', 'der', 'Rucksack', 'compound', 'Der Rucksack ist schwer.',
    ['backpack', 'The backpack is heavy.'], ['حقيبة ظهر', 'حقيبة الظهر ثقيلة.'], {plural: 'Rucksäcke', base: ['der', 'Sack']}),
  word('handtasche', 'die', 'Handtasche', 'compound', 'Die Handtasche ist aus Leder.',
    ['handbag', 'The handbag is made of leather.', 'worn or carried by hand'], ['حقيبة يد', 'حقيبة اليد مصنوعة من الجلد.', 'تُحمل باليد'], {plural: 'Handtaschen', base: ['die', 'Tasche']}),
  word('tasche', 'die', 'Tasche', 'endingE', 'Die Tasche ist offen.',
    ['bag', 'The bag is open.', 'any bag'], ['حقيبة', 'الحقيبة مفتوحة.', 'أي حقيبة'], {plural: 'Taschen'}),
  word('koffer', 'der', 'Koffer', 'endingEr', 'Der Koffer ist gepackt.',
    ['suitcase', 'The suitcase is packed.'], ['حقيبة سفر', 'حقيبة السفر جاهزة.'], {plural: 'Koffer'}),
  word('regenschirm', 'der', 'Regenschirm', 'compound', 'Der Regenschirm ist nass.',
    ['umbrella', 'The umbrella is wet.'], ['مظلة', 'المظلة مبللة.'], {plural: 'Regenschirme', base: ['der', 'Schirm']}),
  word('buch', 'das', 'Buch', 'oneSyllableException', 'Das Buch ist spannend.',
    ['book', 'The book is exciting.'], ['كتاب', 'الكتاب مشوّق.'], {plural: 'Bücher'}),
  word('schere', 'die', 'Schere', 'endingE', 'Die Schere ist scharf.',
    ['scissors', 'The scissors are sharp.'], ['مقص', 'المقص حاد.'], {plural: 'Scheren'}),
  word('krawatte', 'die', 'Krawatte', 'endingE', 'Die Krawatte ist blau.',
    ['tie', 'The tie is blue.'], ['ربطة عنق', 'ربطة العنق زرقاء.'], {plural: 'Krawatten'}),
  word('teddybaer', 'der', 'Teddybär', 'compound', 'Der Teddybär sitzt auf dem Bett.',
    ['teddy bear', 'The teddy bear is sitting on the bed.'], ['دمية دب', 'دمية الدب جالسة على السرير.'], {plural: 'Teddybären', base: ['der', 'Bär']}),
  word('ball', 'der', 'Ball', 'oneSyllable', 'Der Ball ist rund.',
    ['ball', 'The ball is round.'], ['كرة', 'الكرة مستديرة.'], {plural: 'Bälle'}),

  // People, animals and the street
  word('mensch', 'der', 'Mensch', 'humanWord', 'Der Mensch braucht Schlaf.',
    ['human being', 'Humans need sleep.', 'a human, as opposed to an animal'], ['إنسان', 'الإنسان يحتاج إلى النوم.', 'إنسان، لا حيوان'], {plural: 'Menschen'}),
  word('person', 'die', 'Person', 'humanWord', 'Die Person wartet draußen.',
    ['person', 'The person is waiting outside.', 'an individual'], ['شخص', 'الشخص ينتظر في الخارج.', 'فرد بعينه'], {plural: 'Personen'}),
  word('katze', 'die', 'Katze', 'endingE', 'Die Katze schläft.',
    ['cat', 'The cat is sleeping.'], ['قطة', 'القطة نائمة.'], {plural: 'Katzen'}),
  word('hund', 'der', 'Hund', 'oneSyllable', 'Der Hund ist freundlich.',
    ['dog', 'The dog is friendly.'], ['كلب', 'الكلب ودود.'], {plural: 'Hunde'}),
  word('vogel', 'der', 'Vogel', 'endingEl', 'Der Vogel singt.',
    ['bird', 'The bird is singing.'], ['طائر', 'الطائر يغرّد.'], {plural: 'Vögel'}),
  word('fahrrad', 'das', 'Fahrrad', 'compound', 'Das Fahrrad steht im Flur.',
    ['bicycle', 'The bicycle is in the hallway.'], ['دراجة', 'الدراجة في الممر.'], {plural: 'Fahrräder', base: ['das', 'Rad']}),
  word('auto', 'das', 'Auto', 'loanword', 'Das Auto ist schnell.',
    ['car', 'The car is fast.'], ['سيارة', 'السيارة سريعة.'], {plural: 'Autos'}),
  word('bus', 'der', 'Bus', 'oneSyllable', 'Der Bus kommt gleich.',
    ['bus', 'The bus is coming soon.'], ['حافلة', 'الحافلة ستصل قريبًا.'], {plural: 'Busse'}),
  word('zug', 'der', 'Zug', 'oneSyllable', 'Der Zug ist pünktlich.',
    ['train', 'The train is on time.'], ['قطار', 'القطار في موعده.'], {plural: 'Züge'}),
];
