export interface StrokeStep {
  points: Array<[number, number]>; // Normalized 0..100 coordinates
  isDot?: boolean;
  hintRu: string;
}

export interface ArabicLetter {
  id: string;
  order: number;
  char: string;
  nameRu: string;
  translit: string;
  soundRu: string;
  category: 'базовая' | 'межзубная' | 'гортанная' | 'эмфатическая' | 'полугласная';
  connectsLeft: boolean;
  descendsBelowLine: boolean;
  articulationRu: string;
  writingTipRu: string;
  forms: {
    isolated: string;
    initial: string;
    medial: string;
    final: string;
  };
  lessonId: number;
  strokes: StrokeStep[];
}

export interface HarakatItem {
  id: string;
  mark: string;
  nameRu: string;
  shortSound: string;
  exampleWithBa: string;
  exampleTranslit: string;
  ruleRu: string;
  positionRu: 'над буквой' | 'под буквой' | 'удвоение';
}

export interface ArabicWord {
  id: string;
  arabic: string;
  arabicNoHarakat: string;
  translit: string;
  meaningRu: string;
  category: string;
  lessonLevel: number;
  letters: Array<{
    char: string;
    nameRu: string;
    position: 'отдельная' | 'начальная' | 'серединная' | 'конечная';
    sound: string;
  }>;
}

export interface CourseLesson {
  id: number;
  numberLabel: string;
  titleRu: string;
  subtitleRu: string;
  durationMin: number;
  goalRu: string;
  theoryPoints: Array<{
    title: string;
    text: string;
    exampleArabic?: string;
    exampleRead?: string;
  }>;
  letterIds: string[];
  quiz: Array<{
    questionRu: string;
    arabicPrompt?: string;
    options: string[];
    correctIndex: number;
    explanationRu: string;
  }>;
}

const ZWJ = '\u200D';

function makeForms(char: string, connectsLeft: boolean) {
  if (!connectsLeft) {
    return {
      isolated: char,
      initial: char,
      medial: `${ZWJ}${char}`,
      final: `${ZWJ}${char}`,
    };
  }
  return {
    isolated: char,
    initial: `${char}${ZWJ}`,
    medial: `${ZWJ}${char}${ZWJ}`,
    final: `${ZWJ}${char}`,
  };
}

export const ARABIC_LETTERS: ArabicLetter[] = [
  {
    id: 'alif',
    order: 1,
    char: 'ا',
    nameRu: 'Алиф',
    translit: 'ā / а',
    soundRu: 'Долгий гласный «а» или носитель хамзы',
    category: 'полугласная',
    connectsLeft: false,
    descendsBelowLine: false,
    articulationRu: 'Сама по себе не имеет звука. В середине или конце слова тянет звук «а» (как длинное «аа»). С хамзой (أ / إ) даёт краткий твёрдый старт гласного.',
    writingTipRu: 'Пишется строго сверху вниз до строки письма. Не соединяется со следующей буквой слева.',
    forms: makeForms('ا', false),
    lessonId: 1,
    strokes: [
      { points: [[50, 18], [50, 72]], hintRu: 'Прямая линия строго сверху вниз до строки' },
    ],
  },
  {
    id: 'ba',
    order: 2,
    char: 'ب',
    nameRu: 'Ба',
    translit: 'b / б',
    soundRu: 'Звонкий губно-губной «б»',
    category: 'базовая',
    connectsLeft: true,
    descendsBelowLine: false,
    articulationRu: 'Произносится как обычный русский «б» — смыканием обеих губ, но без мягкости. Всегда твёрже перед «и».',
    writingTipRu: 'Лодочка пишется справа налево по строке, затем ставится одна точка снизу.',
    forms: makeForms('ب', true),
    lessonId: 1,
    strokes: [
      { points: [[74, 48], [72, 66], [48, 68], [26, 65], [25, 48]], hintRu: 'Лодочка справа налево по строке' },
      { points: [[50, 81], [50, 82]], isDot: true, hintRu: 'Одна точка под серединой' },
    ],
  },
  {
    id: 'ta',
    order: 3,
    char: 'ت',
    nameRu: 'Та',
    translit: 't / т',
    soundRu: 'Лёгкий зубной «т»',
    category: 'базовая',
    connectsLeft: true,
    descendsBelowLine: false,
    articulationRu: 'Кончик языка упирается в верхние передние зубы. Похожа на русский «т», но с лёгким придыханием.',
    writingTipRu: 'Та же форма лодочки, что у «Ба», но две точки располагаются сверху.',
    forms: makeForms('ت', true),
    lessonId: 1,
    strokes: [
      { points: [[74, 48], [72, 66], [48, 68], [26, 65], [25, 48]], hintRu: 'Лодочка справа налево' },
      { points: [[57, 36], [57, 37]], isDot: true, hintRu: 'Правая точка сверху' },
      { points: [[43, 36], [43, 37]], isDot: true, hintRu: 'Левая точка сверху' },
    ],
  },
  {
    id: 'tha',
    order: 4,
    char: 'ث',
    nameRu: 'Са (межзубный)',
    translit: 'th / с̱',
    soundRu: 'Межзубный глухой звук (как англ. th в think)',
    category: 'межзубная',
    connectsLeft: true,
    descendsBelowLine: false,
    articulationRu: 'Кончик языка слегка зажмите между верхними и нижними зубами и выдохните воздух. Не заменяйте обычным «с»!',
    writingTipRu: 'Лодочка справа налево, затем три точки треугольником сверху.',
    forms: makeForms('ث', true),
    lessonId: 1,
    strokes: [
      { points: [[74, 48], [72, 66], [48, 68], [26, 65], [25, 48]], hintRu: 'Лодочка справа налево' },
      { points: [[57, 38], [57, 39]], isDot: true, hintRu: 'Правая точка' },
      { points: [[43, 38], [43, 39]], isDot: true, hintRu: 'Левая точка' },
      { points: [[50, 27], [50, 28]], isDot: true, hintRu: 'Верхняя точка треугольника' },
    ],
  },
  {
    id: 'jim',
    order: 5,
    char: 'ج',
    nameRu: 'Джим',
    translit: 'j / дж',
    soundRu: 'Слитный звонкий «дж»',
    category: 'базовая',
    connectsLeft: true,
    descendsBelowLine: true,
    articulationRu: 'Средняя часть языка прижимается к твёрдому нёбу, как мягкое «дж» в слове «джинсы».',
    writingTipRu: 'Верхняя «бровь» пишется слева направо, затем округлая чаша спускается под строку. Точка внутри.',
    forms: makeForms('ج', true),
    lessonId: 2,
    strokes: [
      { points: [[34, 34], [62, 32], [44, 52], [32, 68], [48, 84], [70, 78]], hintRu: 'Верхняя дуга вправо, затем большой полукруг вниз' },
      { points: [[51, 61], [51, 62]], isDot: true, hintRu: 'Точка внутри чаши' },
    ],
  },
  {
    id: 'ha_soft',
    order: 6,
    char: 'ح',
    nameRu: 'Ха (гортанный)',
    translit: 'ḥ / х̣',
    soundRu: 'Чистый сильный выдох из глубины горла',
    category: 'гортанная',
    connectsLeft: true,
    descendsBelowLine: true,
    articulationRu: 'Как будто вы греете руки на морозе или дышите на стекло: воздух выходит из середины глотки без хрипа и царапанья.',
    writingTipRu: 'Точно такая же форма, как у «Джим», но совсем без точек.',
    forms: makeForms('ح', true),
    lessonId: 2,
    strokes: [
      { points: [[34, 34], [62, 32], [44, 52], [32, 68], [48, 84], [70, 78]], hintRu: 'Дуга вправо и большой полукруг под строку, без точек' },
    ],
  },
  {
    id: 'kha',
    order: 7,
    char: 'خ',
    nameRu: 'Ха (хриплый)',
    translit: 'kh / х',
    soundRu: 'Хрипящий заднеязычный «х»',
    category: 'гортанная',
    connectsLeft: true,
    descendsBelowLine: true,
    articulationRu: 'Глубже и твёрже русского «х» в слове «холод». Задняя часть языка вибрирует у мягкого нёба.',
    writingTipRu: 'Форма «Ха», но с одной точкой сверху над дугой.',
    forms: makeForms('خ', true),
    lessonId: 2,
    strokes: [
      { points: [[34, 34], [62, 32], [44, 52], [32, 68], [48, 84], [70, 78]], hintRu: 'Основная форма как у Ха' },
      { points: [[50, 20], [50, 21]], isDot: true, hintRu: 'Точка над верхней дугой' },
    ],
  },
  {
    id: 'dal',
    order: 8,
    char: 'د',
    nameRu: 'Даль',
    translit: 'd / д',
    soundRu: 'Звонкий зубной «д»',
    category: 'базовая',
    connectsLeft: false,
    descendsBelowLine: false,
    articulationRu: 'Произносится как чистый русский «д», кончик языка у верхних резцов. Всегда стоит на строке.',
    writingTipRu: 'Пишется одним движением сверху-слева вниз и влево по строке. Не соединяется слева.',
    forms: makeForms('د', false),
    lessonId: 2,
    strokes: [
      { points: [[40, 36], [66, 52], [64, 68], [34, 68]], hintRu: 'Наклон вниз вправо, затем опора влево по строке' },
    ],
  },
  {
    id: 'dhal',
    order: 9,
    char: 'ذ',
    nameRu: 'Заль (межзубный)',
    translit: 'dh / з̱',
    soundRu: 'Звонкий межзубный (как англ. th в this)',
    category: 'межзубная',
    connectsLeft: false,
    descendsBelowLine: false,
    articulationRu: 'Точно такое же положение языка между зубами, как у буквы ث, только с добавлением голоса (звонкий).',
    writingTipRu: 'Форма идентична «Даль», сверху ставится одна точка. Не соединяется слева.',
    forms: makeForms('ذ', false),
    lessonId: 2,
    strokes: [
      { points: [[40, 36], [66, 52], [64, 68], [34, 68]], hintRu: 'Как Даль — сверху вниз и влево' },
      { points: [[52, 24], [52, 25]], isDot: true, hintRu: 'Одна точка сверху' },
    ],
  },
  {
    id: 'ra',
    order: 10,
    char: 'ر',
    nameRu: 'Ра',
    translit: 'r / р',
    soundRu: 'Одноударный или раскатистый «р»',
    category: 'базовая',
    connectsLeft: false,
    descendsBelowLine: true,
    articulationRu: 'Кончик языка слегка касается альвеол (бугорков за верхними зубами). С «а» и «у» звучит твёрдо, с «и» — мягче.',
    writingTipRu: 'Плавный серп сверху вниз, спускающийся ниже строки письма. Не соединяется слева.',
    forms: makeForms('ر', false),
    lessonId: 2,
    strokes: [
      { points: [[60, 42], [58, 62], [44, 78], [28, 82]], hintRu: 'Плавная дуга сверху вниз и влево под строку' },
    ],
  },
  {
    id: 'zay',
    order: 11,
    char: 'ز',
    nameRu: 'Зай',
    translit: 'z / з',
    soundRu: 'Звонкий свистящий «з»',
    category: 'базовая',
    connectsLeft: false,
    descendsBelowLine: true,
    articulationRu: 'Звонкий звук, близкий к русскому «з» в слове «зонт».',
    writingTipRu: 'Тот же серп, что у «Ра», но с точкой сверху. Не соединяется слева.',
    forms: makeForms('ز', false),
    lessonId: 2,
    strokes: [
      { points: [[60, 42], [58, 62], [44, 78], [28, 82]], hintRu: 'Дуга как у Ра под строку' },
      { points: [[58, 28], [58, 29]], isDot: true, hintRu: 'Одна точка сверху' },
    ],
  },
  {
    id: 'sin',
    order: 12,
    char: 'س',
    nameRu: 'Син',
    translit: 's / с',
    soundRu: 'Чистый свистящий «с»',
    category: 'базовая',
    connectsLeft: true,
    descendsBelowLine: true,
    articulationRu: 'Лёгкий и звонкий свистящий «с», как в русском слове «сон».',
    writingTipRu: 'Два маленьких зубчика справа налево по строке, затем глубокая округлая чаша спускается под строку.',
    forms: makeForms('س', true),
    lessonId: 3,
    strokes: [
      { points: [[78, 46], [70, 58], [62, 46], [54, 58], [46, 46], [42, 74], [30, 82], [20, 72], [20, 54]], hintRu: 'Два зубчика справа налево и глубокая чаша в конце' },
    ],
  },
  {
    id: 'shin',
    order: 13,
    char: 'ش',
    nameRu: 'Шин',
    translit: 'sh / ш',
    soundRu: 'Мягкий шипящий «ш»',
    category: 'базовая',
    connectsLeft: true,
    descendsBelowLine: true,
    articulationRu: 'Чуть мягче русского «ш», ближе к «ш» в слове «шина» или «щ» без сильного призвука «ч».',
    writingTipRu: 'Форма буквы «Син» плюс три точки треугольником сверху.',
    forms: makeForms('ش', true),
    lessonId: 3,
    strokes: [
      { points: [[78, 46], [70, 58], [62, 46], [54, 58], [46, 46], [42, 74], [30, 82], [20, 72], [20, 54]], hintRu: 'Зубчики и чаша как у Син' },
      { points: [[68, 34], [68, 35]], isDot: true, hintRu: 'Правая точка' },
      { points: [[54, 34], [54, 35]], isDot: true, hintRu: 'Левая точка' },
      { points: [[61, 23], [61, 24]], isDot: true, hintRu: 'Верхняя точка' },
    ],
  },
  {
    id: 'sad',
    order: 14,
    char: 'ص',
    nameRu: 'Сад (эмфатический)',
    translit: 'ṣ / с̣',
    soundRu: 'Твёрдый объёмный «с»',
    category: 'эмфатическая',
    connectsLeft: true,
    descendsBelowLine: true,
    articulationRu: 'Начинайте как «с», но опустите середину языка и поднимите заднюю стенку к мягкому нёбу. Окрашивает следующее «а» в глубокое «о/ы».',
    writingTipRu: 'Петля пишется слева направо-вверх и закрывается на строке, затем добавляется зубец и чаша как у «Син».',
    forms: makeForms('ص', true),
    lessonId: 3,
    strokes: [
      { points: [[46, 56], [62, 40], [78, 46], [76, 58], [46, 58], [42, 76], [28, 82], [20, 70], [20, 52]], hintRu: 'Овальная петля вправо, возврат влево и чаша под строку' },
    ],
  },
  {
    id: 'dad',
    order: 15,
    char: 'ض',
    nameRu: 'Дад (эмфатический)',
    translit: 'ḍ / д̣',
    soundRu: 'Твёрдый боковой «д»',
    category: 'эмфатическая',
    connectsLeft: true,
    descendsBelowLine: true,
    articulationRu: 'Уникальный звук арабского языка! Боковой край языка прижат к верхним коренным зубам, произносится тяжело и объёмно.',
    writingTipRu: 'Точно как «Сад», но с одной точкой над петлёй.',
    forms: makeForms('ض', true),
    lessonId: 3,
    strokes: [
      { points: [[46, 56], [62, 40], [78, 46], [76, 58], [46, 58], [42, 76], [28, 82], [20, 70], [20, 52]], hintRu: 'Петля и чаша как у Сад' },
      { points: [[64, 28], [64, 29]], isDot: true, hintRu: 'Точка над овальной петлёй' },
    ],
  },
  {
    id: 'tah',
    order: 16,
    char: 'ط',
    nameRu: 'Та (эмфатический)',
    translit: 'ṭ / т̣',
    soundRu: 'Мощный твёрдый «т»',
    category: 'эмфатическая',
    connectsLeft: true,
    descendsBelowLine: false,
    articulationRu: 'Произносится с напряжённым корнем языка, без придыхания. Делает последующее «а» похожим на глубокое «о».',
    writingTipRu: 'Сначала овальная петля на строке, затем вертикальная палочка сверху вниз в левую часть петли.',
    forms: makeForms('ط', true),
    lessonId: 3,
    strokes: [
      { points: [[42, 62], [60, 44], [74, 52], [70, 64], [32, 64]], hintRu: 'Петля на строке справа налево' },
      { points: [[46, 20], [46, 62]], hintRu: 'Вертикальная черта сверху вниз' },
    ],
  },
  {
    id: 'zah',
    order: 17,
    char: 'ظ',
    nameRu: 'За (эмфатический)',
    translit: 'ẓ / з̣',
    soundRu: 'Твёрдый межзубный звонкий «з»',
    category: 'эмфатическая',
    connectsLeft: true,
    descendsBelowLine: false,
    articulationRu: 'Язык между зубами как в ذ, но задняя часть языка поднята (как будто во рту горячая картошка).',
    writingTipRu: 'Форма полностью повторяет «Та» эмфатическую, справа от палочки ставится точка.',
    forms: makeForms('ظ', true),
    lessonId: 3,
    strokes: [
      { points: [[42, 62], [60, 44], [74, 52], [70, 64], [32, 64]], hintRu: 'Петля на строке' },
      { points: [[46, 20], [46, 62]], hintRu: 'Вертикальная черта сверху вниз' },
      { points: [[64, 34], [64, 35]], isDot: true, hintRu: 'Точка справа от вертикальной черты' },
    ],
  },
  {
    id: 'ayn',
    order: 18,
    char: 'ع',
    nameRu: 'Айн',
    translit: 'ʿ / ‘',
    soundRu: 'Глубокий гортанный сжатый звук',
    category: 'гортанная',
    connectsLeft: true,
    descendsBelowLine: true,
    articulationRu: 'Слегка сожмите середину глотки (как при лёгком усилии) и дайте голос на огласовку. Звучит глубоко и бархатно.',
    writingTipRu: 'Маленькая буква «с» в другую сторону над строкой, плавно переходящая в большую нижнюю дугу под строкой.',
    forms: makeForms('ع', true),
    lessonId: 4,
    strokes: [
      { points: [[60, 32], [44, 28], [40, 42], [58, 48], [38, 60], [34, 78], [54, 86], [72, 78]], hintRu: 'Малый верхний полукруг и большой нижний полукруг под строку' },
    ],
  },
  {
    id: 'ghayn',
    order: 19,
    char: 'غ',
    nameRu: 'Гайн',
    translit: 'gh / г',
    soundRu: 'Звонкий увулярный «г» (как французское r)',
    category: 'гортанная',
    connectsLeft: true,
    descendsBelowLine: true,
    articulationRu: 'Звонкая пара к хрипящему خ. Похож на мягкое полоскание горла или грассирующее французское «r».',
    writingTipRu: 'Та же форма, что у «Айн», с одной точкой сверху.',
    forms: makeForms('غ', true),
    lessonId: 4,
    strokes: [
      { points: [[60, 32], [44, 28], [40, 42], [58, 48], [38, 60], [34, 78], [54, 86], [72, 78]], hintRu: 'Форма как у Айн' },
      { points: [[50, 18], [50, 19]], isDot: true, hintRu: 'Точка над верхней дугой' },
    ],
  },
  {
    id: 'fa',
    order: 20,
    char: 'ف',
    nameRu: 'Фа',
    translit: 'f / ф',
    soundRu: 'Губно-зубной «ф»',
    category: 'базовая',
    connectsLeft: true,
    descendsBelowLine: false,
    articulationRu: 'Нижняя губа касается верхних зубов — практически совпадает с русским «ф».',
    writingTipRu: 'Маленькая круглая головка по часовой стрелке над строкой и плоская лодочка влево по строке. Одна точка сверху.',
    forms: makeForms('ف', true),
    lessonId: 4,
    strokes: [
      { points: [[66, 48], [72, 38], [62, 36], [60, 50], [72, 54], [72, 66], [30, 66], [26, 54]], hintRu: 'Круглая головка и плоская лодочка по строке' },
      { points: [[66, 24], [66, 25]], isDot: true, hintRu: 'Одна точка над головкой' },
    ],
  },
  {
    id: 'qaf',
    order: 21,
    char: 'ق',
    nameRu: 'Каф (глубокий)',
    translit: 'q / к̣',
    soundRu: 'Глубокий гортанный «к» от язычка',
    category: 'эмфатическая',
    connectsLeft: true,
    descendsBelowLine: true,
    articulationRu: 'Самая задняя часть языка касается маленького язычка в горле. Звучит отрывисто, плотно и глубоко, не как русское «к».',
    writingTipRu: 'Головка как у «Фа», но чаша глубокая и уходит под строку (как у «Нун»). Две точки сверху.',
    forms: makeForms('ق', true),
    lessonId: 4,
    strokes: [
      { points: [[66, 46], [72, 36], [60, 35], [58, 48], [68, 54], [64, 76], [44, 82], [28, 72], [28, 54]], hintRu: 'Головка и глубокая чаша под строку' },
      { points: [[68, 22], [68, 23]], isDot: true, hintRu: 'Правая точка' },
      { points: [[56, 22], [56, 23]], isDot: true, hintRu: 'Левая точка' },
    ],
  },
  {
    id: 'kaf',
    order: 22,
    char: 'ك',
    nameRu: 'Кяф',
    translit: 'k / к',
    soundRu: 'Чистый лёгкий «к»',
    category: 'базовая',
    connectsLeft: true,
    descendsBelowLine: false,
    articulationRu: 'Обычный звук «к», как в русском слове «кот», произносится мягче и выше, чем ق.',
    writingTipRu: 'Вертикаль вниз и длинный штрих влево по строке, внутри ставится маленький значок (мини-кяф).',
    forms: makeForms('ك', true),
    lessonId: 4,
    strokes: [
      { points: [[66, 22], [66, 66], [28, 66], [26, 54]], hintRu: 'Вертикально вниз и влево по строке' },
      { points: [[52, 38], [44, 46], [52, 48], [42, 54]], hintRu: 'Маленький штрих внутри буквы' },
    ],
  },
  {
    id: 'lam',
    order: 23,
    char: 'ل',
    nameRu: 'Лям',
    translit: 'l / л',
    soundRu: 'Средний чистый «л»',
    category: 'базовая',
    connectsLeft: true,
    descendsBelowLine: true,
    articulationRu: 'Мягче твёрдого русского «л» в слове «лук», ближе к европейскому нейтральному «l».',
    writingTipRu: 'Высокая вертикаль сверху вниз, переходящая в округлую чашу чуть ниже строки.',
    forms: makeForms('ل', true),
    lessonId: 4,
    strokes: [
      { points: [[64, 18], [64, 68], [50, 82], [32, 76], [30, 58]], hintRu: 'Высокая прямая вниз и округлая чаша влево-вверх' },
    ],
  },
  {
    id: 'mim',
    order: 24,
    char: 'م',
    nameRu: 'Мим',
    translit: 'm / м',
    soundRu: 'Носовой губно-губной «м»',
    category: 'базовая',
    connectsLeft: true,
    descendsBelowLine: true,
    articulationRu: 'Совпадает с русским «м». Губы смыкаются спокойно.',
    writingTipRu: 'Маленькая круглая петелька на строке, затем короткая черта влево и длинный хвост строго вниз.',
    forms: makeForms('م', true),
    lessonId: 5,
    strokes: [
      { points: [[52, 46], [66, 40], [68, 54], [46, 54], [40, 56], [40, 84]], hintRu: 'Маленькая петля сверху и прямой хвост вниз под строку' },
    ],
  },
  {
    id: 'nun',
    order: 25,
    char: 'ن',
    nameRu: 'Нун',
    translit: 'n / н',
    soundRu: 'Зубной сонорный «н»',
    category: 'базовая',
    connectsLeft: true,
    descendsBelowLine: true,
    articulationRu: 'Как русский «н». В начале и середине слова выглядит точно как «Ба»/«Та», но точка одна сверху.',
    writingTipRu: 'В отдельной и конечной формах имеет глубокую чашу под строкой. Одна точка строго в центре сверху.',
    forms: makeForms('ن', true),
    lessonId: 5,
    strokes: [
      { points: [[68, 44], [66, 72], [48, 82], [30, 70], [30, 48]], hintRu: 'Глубокая чаша справа налево под строку' },
      { points: [[50, 38], [50, 39]], isDot: true, hintRu: 'Одна точка над центром чаши' },
    ],
  },
  {
    id: 'ha_light',
    order: 26,
    char: 'ه',
    nameRu: 'Ха (лёгкий выдох)',
    translit: 'h / х̱',
    soundRu: 'Лёгкий грудной выдох (как англ. h в hello)',
    category: 'гортанная',
    connectsLeft: true,
    descendsBelowLine: false,
    articulationRu: 'Очень мягкий, почти неслышный выдох из глубины груди, без всякого трения.',
    writingTipRu: 'В изолированной форме — каплевидный кружок на строке. В середине слова — две петли («восьмёрка»).',
    forms: makeForms('ه', true),
    lessonId: 5,
    strokes: [
      { points: [[48, 34], [66, 48], [62, 66], [38, 66], [34, 48], [48, 34]], hintRu: 'Каплевидная петля на строке' },
    ],
  },
  {
    id: 'waw',
    order: 27,
    char: 'و',
    nameRu: 'Уау',
    translit: 'w / ū / у',
    soundRu: 'Округлый губно-губной «у» (как англ. w)',
    category: 'полугласная',
    connectsLeft: false,
    descendsBelowLine: true,
    articulationRu: 'Вытяните губы в трубочку, как для «у», но произнесите кратко и звонко (как «w» в water). Также даёт долгий гласный «уу».',
    writingTipRu: 'Небольшая головка над строкой и хвост-серп под строку (как у «Ра»). Не соединяется слева.',
    forms: makeForms('و', false),
    lessonId: 5,
    strokes: [
      { points: [[58, 48], [64, 34], [50, 34], [48, 48], [62, 52], [58, 72], [42, 82], [28, 82]], hintRu: 'Круглая головка и плавный хвост под строку' },
    ],
  },
  {
    id: 'ya',
    order: 28,
    char: 'ي',
    nameRu: 'Йа',
    translit: 'y / ī / й',
    soundRu: 'Звонкий «й» или долгий гласный «ии»',
    category: 'полугласная',
    connectsLeft: true,
    descendsBelowLine: true,
    articulationRu: 'Как русский «й» в слове «йод» или «май». После кясры (ِ) тянет звук «и» в два раза дольше.',
    writingTipRu: 'Волна S-образная в начале, уходящая в широкую чашу под строкой. Две точки под чашей.',
    forms: makeForms('ي', true),
    lessonId: 5,
    strokes: [
      { points: [[64, 40], [48, 38], [42, 50], [66, 56], [62, 76], [42, 82], [26, 70], [28, 52]], hintRu: 'S-образный изгиб и чаша под строку' },
      { points: [[56, 89], [56, 90]], isDot: true, hintRu: 'Правая точка снизу' },
      { points: [[44, 89], [44, 90]], isDot: true, hintRu: 'Левая точка снизу' },
    ],
  },
];

export const HARAKAT_LIST: HarakatItem[] = [
  {
    id: 'fatha',
    mark: 'َ',
    nameRu: 'Фатха',
    shortSound: 'а',
    exampleWithBa: 'بَ',
    exampleTranslit: 'ба',
    ruleRu: 'Косая чёрточка над буквой. Даёт краткий открытый звук «а» (с твёрдыми буквами звучит глубже, ближе к «о»).',
    positionRu: 'над буквой',
  },
  {
    id: 'kasra',
    mark: 'ِ',
    nameRu: 'Кясра',
    shortSound: 'и',
    exampleWithBa: 'بِ',
    exampleTranslit: 'би',
    ruleRu: 'Косая чёрточка под буквой. Даёт краткий чёткий звук «и», не смягчая предыдущую согласную.',
    positionRu: 'под буквой',
  },
  {
    id: 'damma',
    mark: 'ُ',
    nameRu: 'Дамма',
    shortSound: 'у',
    exampleWithBa: 'بُ',
    exampleTranslit: 'бу',
    ruleRu: 'Значок в виде маленькой «و» над буквой. Даёт краткий округлый звук «у».',
    positionRu: 'над буквой',
  },
  {
    id: 'sukun',
    mark: 'ْ',
    nameRu: 'Сукун',
    shortSound: '—',
    exampleWithBa: 'بْ',
    exampleTranslit: 'б',
    ruleRu: 'Маленький кружок над буквой. Означает отсутствие гласного звука — читается только чистая согласная.',
    positionRu: 'над буквой',
  },
  {
    id: 'shadda',
    mark: 'ّ',
    nameRu: 'Шадда',
    shortSound: '×2',
    exampleWithBa: 'بَّ',
    exampleTranslit: 'бба',
    ruleRu: 'Маленькая буква «ω» над согласной. Удваивает букву (будто две одинаковые буквы подряд: первая с сукуном, вторая с огласовкой).',
    positionRu: 'удвоение',
  },
  {
    id: 'tanwin_fath',
    mark: 'ً',
    nameRu: 'Танвин-фатх',
    shortSound: 'ан',
    exampleWithBa: 'بًا',
    exampleTranslit: 'бан',
    ruleRu: 'Две фатхи в конце имени существительного. Добавляет окончание «-ан» (обычно пишется с нечитаемым алифом).',
    positionRu: 'над буквой',
  },
  {
    id: 'tanwin_kasr',
    mark: 'ٍ',
    nameRu: 'Танвин-кяср',
    shortSound: 'ин',
    exampleWithBa: 'بٍ',
    exampleTranslit: 'бин',
    ruleRu: 'Две кясры под последней буквой слова. Добавляет окончание «-ин».',
    positionRu: 'под буквой',
  },
  {
    id: 'tanwin_damm',
    mark: 'ٌ',
    nameRu: 'Танвин-дамм',
    shortSound: 'ун',
    exampleWithBa: 'بٌ',
    exampleTranslit: 'бун',
    ruleRu: 'Две даммы над последней буквой слова. Добавляет окончание «-ун».',
    positionRu: 'над буквой',
  },
];

export const READING_WORDS: ArabicWord[] = [
  {
    id: 'bab',
    arabic: 'بَابٌ',
    arabicNoHarakat: 'باب',
    translit: 'баа-бун',
    meaningRu: 'дверь',
    category: 'Предметы',
    lessonLevel: 1,
    letters: [
      { char: 'ب', nameRu: 'Ба + фатха', position: 'начальная', sound: 'ба' },
      { char: 'ا', nameRu: 'Алиф (долгота)', position: 'конечная', sound: 'аа' },
      { char: 'ب', nameRu: 'Ба + танвин-дамм', position: 'отдельная', sound: 'бун' },
    ],
  },
  {
    id: 'bayt',
    arabic: 'بَيْتٌ',
    arabicNoHarakat: 'بيت',
    translit: 'бай-тун',
    meaningRu: 'дом',
    category: 'Предметы',
    lessonLevel: 1,
    letters: [
      { char: 'ب', nameRu: 'Ба + фатха', position: 'начальная', sound: 'ба' },
      { char: 'ي', nameRu: 'Йа + сукун', position: 'серединная', sound: 'й' },
      { char: 'ت', nameRu: 'Та + танвин-дамм', position: 'конечная', sound: 'тун' },
    ],
  },
  {
    id: 'kitab',
    arabic: 'كِتَابٌ',
    arabicNoHarakat: 'كتاب',
    translit: 'ки-таа-бун',
    meaningRu: 'книга',
    category: 'Учёба',
    lessonLevel: 4,
    letters: [
      { char: 'ك', nameRu: 'Кяф + кясра', position: 'начальная', sound: 'ки' },
      { char: 'ت', nameRu: 'Та + фатха', position: 'серединная', sound: 'та' },
      { char: 'ا', nameRu: 'Алиф (долгота)', position: 'конечная', sound: 'аа' },
      { char: 'ب', nameRu: 'Ба + танвин-дамм', position: 'отдельная', sound: 'бун' },
    ],
  },
  {
    id: 'qalam',
    arabic: 'قَلَمٌ',
    arabicNoHarakat: 'قلم',
    translit: 'ка-ля-мун',
    meaningRu: 'ручка (карандаш)',
    category: 'Учёба',
    lessonLevel: 4,
    letters: [
      { char: 'ق', nameRu: 'Каф + фатха', position: 'начальная', sound: 'ка' },
      { char: 'ل', nameRu: 'Лям + фатха', position: 'серединная', sound: 'ля' },
      { char: 'م', nameRu: 'Мим + танвин-дамм', position: 'конечная', sound: 'мун' },
    ],
  },
  {
    id: 'dars',
    arabic: 'دَرْسٌ',
    arabicNoHarakat: 'درس',
    translit: 'дар-сун',
    meaningRu: 'урок',
    category: 'Учёба',
    lessonLevel: 3,
    letters: [
      { char: 'د', nameRu: 'Даль + фатха', position: 'отдельная', sound: 'да' },
      { char: 'ر', nameRu: 'Ра + сукун', position: 'отдельная', sound: 'р' },
      { char: 'س', nameRu: 'Син + танвин-дамм', position: 'отдельная', sound: 'сун' },
    ],
  },
  {
    id: 'shams',
    arabic: 'شَمْسٌ',
    arabicNoHarakat: 'شمس',
    translit: 'шам-сун',
    meaningRu: 'солнце',
    category: 'Природа',
    lessonLevel: 3,
    letters: [
      { char: 'ش', nameRu: 'Шин + фатха', position: 'начальная', sound: 'ша' },
      { char: 'م', nameRu: 'Мим + сукун', position: 'серединная', sound: 'м' },
      { char: 'س', nameRu: 'Син + танвин-дамм', position: 'конечная', sound: 'сун' },
    ],
  },
  {
    id: 'qamar',
    arabic: 'قَمَرٌ',
    arabicNoHarakat: 'قمر',
    translit: 'ка-ма-рун',
    meaningRu: 'луна',
    category: 'Природа',
    lessonLevel: 4,
    letters: [
      { char: 'ق', nameRu: 'Каф + фатха', position: 'начальная', sound: 'ка' },
      { char: 'م', nameRu: 'Мим + фатха', position: 'серединная', sound: 'ма' },
      { char: 'ر', nameRu: 'Ра + танвин-дамм', position: 'конечная', sound: 'рун' },
    ],
  },
  {
    id: 'salam',
    arabic: 'سَلَامٌ',
    arabicNoHarakat: 'سلام',
    translit: 'са-ляя-мун',
    meaningRu: 'мир / приветствие',
    category: 'Общение',
    lessonLevel: 5,
    letters: [
      { char: 'س', nameRu: 'Син + фатха', position: 'начальная', sound: 'са' },
      { char: 'ل', nameRu: 'Лям + фатха', position: 'серединная', sound: 'ля' },
      { char: 'ا', nameRu: 'Алиф (долгота)', position: 'конечная', sound: 'аа' },
      { char: 'م', nameRu: 'Мим + танвин-дамм', position: 'отдельная', sound: 'мун' },
    ],
  },
  {
    id: 'shukran',
    arabic: 'شُكْرًا',
    arabicNoHarakat: 'شكرا',
    translit: 'шук-ран',
    meaningRu: 'спасибо',
    category: 'Общение',
    lessonLevel: 5,
    letters: [
      { char: 'ش', nameRu: 'Шин + дамма', position: 'начальная', sound: 'шу' },
      { char: 'ك', nameRu: 'Кяф + сукун', position: 'серединная', sound: 'к' },
      { char: 'ر', nameRu: 'Ра + танвин-фатх', position: 'конечная', sound: 'ран' },
      { char: 'ا', nameRu: 'Алиф опоры', position: 'отдельная', sound: '—' },
    ],
  },
  {
    id: 'talib',
    arabic: 'طَالِبٌ',
    arabicNoHarakat: 'طالب',
    translit: 'таа-ли-бун',
    meaningRu: 'студент',
    category: 'Учёба',
    lessonLevel: 4,
    letters: [
      { char: 'ط', nameRu: 'Та (тв.) + фатха', position: 'начальная', sound: 'та' },
      { char: 'ا', nameRu: 'Алиф (долгота)', position: 'конечная', sound: 'аа' },
      { char: 'ل', nameRu: 'Лям + кясра', position: 'начальная', sound: 'ли' },
      { char: 'ب', nameRu: 'Ба + танвин-дамм', position: 'конечная', sound: 'бун' },
    ],
  },
  {
    id: 'ilm',
    arabic: 'عِلْمٌ',
    arabicNoHarakat: 'علم',
    translit: 'иль-мун',
    meaningRu: 'знание / наука',
    category: 'Учёба',
    lessonLevel: 5,
    letters: [
      { char: 'ع', nameRu: 'Айн + кясра', position: 'начальная', sound: '‘и' },
      { char: 'ل', nameRu: 'Лям + сукун', position: 'серединная', sound: 'ль' },
      { char: 'م', nameRu: 'Мим + танвин-дамм', position: 'конечная', sound: 'мун' },
    ],
  },
  {
    id: 'nur',
    arabic: 'نُورٌ',
    arabicNoHarakat: 'نور',
    translit: 'нуу-рун',
    meaningRu: 'свет',
    category: 'Природа',
    lessonLevel: 5,
    letters: [
      { char: 'ن', nameRu: 'Нун + дамма', position: 'начальная', sound: 'ну' },
      { char: 'و', nameRu: 'Уау (долгота)', position: 'конечная', sound: 'уу' },
      { char: 'ر', nameRu: 'Ра + танвин-дамм', position: 'отдельная', sound: 'рун' },
    ],
  },
];

export const COURSE_LESSONS: CourseLesson[] = [
  {
    id: 1,
    numberLabel: 'Урок 01',
    titleRu: 'Письмо справа налево и первые 4 буквы',
    subtitleRu: 'Главный принцип арабской вязи: направление, точки и огласовки',
    durationMin: 6,
    goalRu: 'Понять, как соединяются буквы и научиться читать первые слоги.',
    theoryPoints: [
      {
        title: 'Справа налево',
        text: 'Арабский текст всегда читается и пишется справа налево. Начинайте смотреть на слово с правого края.',
        exampleArabic: 'بَابٌ',
        exampleRead: 'читаем справа: б + аа + б',
      },
      {
        title: 'Точки решают всё',
        text: 'Буквы ب (Ба), ت (Та) и ث (Са) имеют абсолютно одинаковую основу-лодочку. Их отличают только количество и положение точек.',
        exampleArabic: 'ب · ت · ث',
        exampleRead: '1 снизу · 2 сверху · 3 сверху',
      },
      {
        title: 'В арабском нет заглавных букв',
        text: 'Вместо заглавных у букв есть 4 формы в зависимости от позиции в слове: отдельная, начальная, серединная и конечная.',
      },
    ],
    letterIds: ['alif', 'ba', 'ta', 'tha'],
    quiz: [
      {
        questionRu: 'В каком направлении читаются и пишутся арабские слова?',
        options: ['Слева направо', 'Справа налево', 'Сверху вниз'],
        correctIndex: 1,
        explanationRu: 'Арабская письменность всегда направлена справа налево.',
      },
      {
        questionRu: 'Какая буква имеет одну точку СНИЗУ под лодочкой?',
        arabicPrompt: 'ب',
        options: ['Ба (б)', 'Та (т)', 'Са (межзубный)'],
        correctIndex: 0,
        explanationRu: 'У буквы Ба (ب) одна точка снизу, у Та (ت) — две сверху, у Са (ث) — три сверху.',
      },
      {
        questionRu: 'Какая из этих букв НЕ соединяется с буквой слева от неё?',
        options: ['ب (Ба)', 'ت (Та)', 'ا (Алиф)'],
        correctIndex: 2,
        explanationRu: 'Алиф (ا) — одна из 6 букв-эгоисток: она соединяется справа, но никогда не тянет руку влево.',
      },
    ],
  },
  {
    id: 2,
    numberLabel: 'Урок 02',
    titleRu: 'Гортанные звуки и 6 несоединяемых букв',
    subtitleRu: 'Знакомство с семейством ج ح خ и буквами без левого соединения',
    durationMin: 8,
    goalRu: 'Различать мягкое и хриплое «х», запомнить буквы د ذ ر ز.',
    theoryPoints: [
      {
        title: 'Шесть несоединяемых букв',
        text: 'Буквы ا, د, ذ, ر, ز, و никогда не соединяются со следующей буквой слева. После них в слове возникает небольшой визуальный разрыв.',
        exampleArabic: 'دَرْسٌ',
        exampleRead: 'د и ر не соединяются слева',
      },
      {
        title: 'Трио ج · ح · خ',
        text: 'У всех трёх букв одинаковая фигура, но разный звук: ج (дж, точка внутри), ح (чистый выдох, без точек), خ (хриплый х, точка сверху).',
      },
    ],
    letterIds: ['jim', 'ha_soft', 'kha', 'dal', 'dhal', 'ra', 'zay'],
    quiz: [
      {
        questionRu: 'Какая из этих букв обозначает чистый гортанный выдох (без хрипа и без точек)?',
        options: ['ج', 'ح', 'خ'],
        correctIndex: 1,
        explanationRu: 'Буква ح (Ха гортанный) пишется без точек и произносится как мягкое тёплое дыхание.',
      },
      {
        questionRu: 'Соединяются ли буквы د (Даль) и ر (Ра) со следующей буквой слева?',
        options: ['Да, всегда', 'Нет, никогда', 'Только в конце слова'],
        correctIndex: 1,
        explanationRu: 'Обе буквы входят в шестёрку несоединяемых справа-налево букв (ا د ذ ر ز و).',
      },
    ],
  },
  {
    id: 3,
    numberLabel: 'Урок 03',
    titleRu: 'Свистящие, шипящие и эмфатика',
    subtitleRu: 'Зубчики س ش и мощные твёрдые буквы ص ض ط ظ',
    durationMin: 9,
    goalRu: 'Научиться отличать лёгкие звуки (س ت) от эмфатических (ص ط).',
    theoryPoints: [
      {
        title: 'Что такое эмфатика?',
        text: 'При произнесении ص, ض, ط, ظ задняя часть языка поднимается к нёбу. Из-за этого последующий звук «а» звучит глубже и объёмнее, ближе к «о».',
        exampleArabic: 'سَ / صَ',
        exampleRead: 'са (лёгко) vs са/со (объёмно)',
      },
      {
        title: 'Как читать огласовки',
        text: 'Красная/золотая чёрточка сверху (َ) даёт «а», чёрточка снизу (ِ) — «и», петелька сверху (ُ) — «у». Без огласовки ставится кружок сукун (ْ).',
      },
    ],
    letterIds: ['sin', 'shin', 'sad', 'dad', 'tah', 'zah'],
    quiz: [
      {
        questionRu: 'Как прочитать слог с огласовкой Кясра (чёрточка под буквой)?',
        arabicPrompt: 'سِ',
        options: ['са', 'си', 'су'],
        correctIndex: 1,
        explanationRu: 'Кясра (ِ) всегда стоит под буквой и даёт гласный звук «и».',
      },
      {
        questionRu: 'Какая буква является твёрдой (эмфатической) парой к букве ت (Та)?',
        options: ['ط', 'ث', 'ش'],
        correctIndex: 0,
        explanationRu: 'ط — мощная эмфатическая «Та» с поднятым корнем языка.',
      },
    ],
  },
  {
    id: 4,
    numberLabel: 'Урок 04',
    titleRu: 'Глубокие звуки: Айн, Гайн, Каф и Лям',
    subtitleRu: 'Характерные звуки арабской речи и высокочастотные соединители',
    durationMin: 8,
    goalRu: 'Освоить разницу между ك (Кяф) и ق (Каф), а также научиться писать ع и غ.',
    theoryPoints: [
      {
        title: 'Фатха + Алиф = долгий звук «аа»',
        text: 'Если после буквы с фатхой (َ) стоит Алиф без огласовок, гласный тянется примерно в 2 раза дольше.',
        exampleArabic: 'كِتَابٌ',
        exampleRead: 'ки-таа-бун (книга)',
      },
      {
        title: 'Разница ف и ق',
        text: 'У ف (Фа) одна точка сверху и плоская основа на строке. У ق (Каф) две точки сверху и глубокая чаша под строкой.',
      },
    ],
    letterIds: ['ayn', 'ghayn', 'fa', 'qaf', 'kaf', 'lam'],
    quiz: [
      {
        questionRu: 'Как правильно перевести и прочитать слово كِتَابٌ?',
        arabicPrompt: 'كِتَابٌ',
        options: ['ки-таа-бун (книга)', 'ка-ля-мун (ручка)', 'баа-бун (дверь)'],
        correctIndex: 0,
        explanationRu: 'كِ (ки) + تَا (таа) + بٌ (бун) = китаабун (книга).',
      },
      {
        questionRu: 'Чем визуально отличаются отдельные формы ف (Фа) и ق (Каф)?',
        options: ['У Фа 1 точка и плоская основа, у Каф 2 точки и глубокая чаша', 'Они пишутся одинаково', 'У Каф точки снизу'],
        correctIndex: 0,
        explanationRu: 'ف плоская с 1 точкой, ق глубокая под строку с 2 точками.',
      },
    ],
  },
  {
    id: 5,
    numberLabel: 'Урок 05',
    titleRu: 'Финал алфавита, долгие гласные и танвин',
    subtitleRu: 'Последние 5 букв م ن ه و ي и чтение целых слов',
    durationMin: 7,
    goalRu: 'Завершить все 28 букв алфавита и уверенно читать слова с огласовками.',
    theoryPoints: [
      {
        title: 'Три долгих гласных: ا · و · ي',
        text: 'Алиф тянет «а» (بَا), Уау после даммы тянет «у» (بُو), а Йа после кясры тянет «и» (بِي).',
        exampleArabic: 'بَا · بُو · بِي',
        exampleRead: 'баа · буу · бии',
      },
      {
        title: 'Танвины в конце слов',
        text: 'Двойная огласовка в конце слова добавляет звук «н»: ً (-ан), ٍ (-ин), ٌ (-ун).',
      },
    ],
    letterIds: ['mim', 'nun', 'ha_light', 'waw', 'ya'],
    quiz: [
      {
        questionRu: 'Как читается слог с долгой гласной Уау?',
        arabicPrompt: 'نُو',
        options: ['наа', 'нии', 'нуу'],
        correctIndex: 2,
        explanationRu: 'Дамма (ُ) + буква و (Уау) дают долгий звук «уу» (нуу).',
      },
      {
        questionRu: 'Какое окончание даёт танвин-дамм (ٌ) в слове سَلَامٌ?',
        options: ['-ан', '-ун', '-ин'],
        correctIndex: 1,
        explanationRu: 'Две даммы (ٌ) в конце слова читаются как «-ун» (саляямун).',
      },
    ],
  },
];
