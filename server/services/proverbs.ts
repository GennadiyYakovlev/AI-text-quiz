// Русскоязычные пословицы и поговорки для викторины (расширенная база для большего разнообразия)
export const RUSSIAN_PROVERBS = [
  "Семь раз отмерь, один раз отрежь",
  "Без труда не выловишь и рыбку из пруда",
  "Что посеешь, то и пожнёшь",
  "Глаза боятся, а руки делают",
  "Дарёному коню в зубы не смотрят",
  "Утро вечера мудренее",
  "На воре шапка горит",
  "Тише едешь — дальше будешь",
  "Не всё то золото, что блестит",
  "Слово не воробей, вылетит — не поймаешь",
  "Лучше синица в руках, чем журавль в небе",
  "Волков бояться — в лес не ходить",
  "Куй железо, пока горячо",
  "Как аукнется, так и откликнется",
  "В тихом омуте черти водятся",
  "Береги платье снову, а честь смолоду",
  "Не имей сто рублей, а имей сто друзей",
  "Встречают по одёжке, а провожают по уму",
  "Терпение и труд всё перетрут",
  "После драки кулаками не машут",
  "Близок локоть, да не укусишь",
  "Готовь сани летом, а телегу зимой",
  "Делу время, потехе час",
  "За двумя зайцами погонишься, ни одного не поймаешь",
  "Кто рано встаёт, тому Бог подаёт",
  "Лес рубят — щепки летят",
  "На чужой каравай рот не разевай",
  "Не буди лихо, пока оно тихо",
  "Под лежачий камень вода не течёт",
  "Работа не волк, в лес не убежит",
  "С волками жить — по-волчьи выть",
  "Тяжело в учении, легко в бою",
  "Человек предполагает, а Бог располагает",
  "Что нас не убивает, то делает нас сильнее",
  "Век живи, век учись",
  "Всякому овощу своё время",
  "Где тонко, там и рвётся",
  "Дело мастера боится",
  "Из песни слова не выкинешь",
  "Кашу маслом не испортишь",
  "Любишь кататься, люби и саночки возить",
  "Маленькое дело лучше большого безделья",
  "Не место красит человека, а человек место",
  "Один в поле не воин",
  "Повторенье — мать ученья",
  "Рыбак рыбака видит издалека",
  "Скажи мне, кто твой друг, и я скажу, кто ты",
  "Ум хорошо, а два лучше",
  "Хорошо там, где нас нет",
  "Цыплят по осени считают"
];

// Должности в геймдеве
export const GAMEDEV_POSITIONS = [
  "программист", "художник", "дизайнер", "тестировщик", 
  "продюсер", "аниматор", "композитор", "сценарист", 
  "владелец компании", "менеджер проекта", "левел-дизайнер",
  "UI-дизайнер", "3D-моделлер", "геймдизайнер"
];

// Предметы из указанных категорий
export const RANDOM_OBJECTS = [
  // Фрукты
  "яблоко", "груша", "банан", "апельсин", "лимон", "вишня", "слива", "персик",
  // Овощи  
  "морковь", "картошка", "капуста", "огурец", "помидор", "лук", "чеснок", "свекла",
  // Строительные инструменты
  "молоток", "отвертка", "дрель", "пила", "гвоздь", "винт", "рубанок", "уровень"
];

// Интерфейс для пословицы с искажением
export interface ProverbData {
  original: string;      // Оригинальная пословица
  distorted: string;     // Искаженная пословица для генерации изображения
  gamedevPosition: string; // Должность из геймдева
  randomObject: string;    // Случайный предмет
}

// Функция для генерации искаженной пословицы по обновленным правилам (4 шага)
export function generateDistortedProverb(): ProverbData {
  // Шаг 1: Придумать русскоязычную пословицу или поговорку
  const originalProverb = RUSSIAN_PROVERBS[Math.floor(Math.random() * RUSSIAN_PROVERBS.length)];
  
  // Шаг 2: Заменить слово-существительное в пословице на должность из геймдева (с согласованием по падежу)
  const gamedevPosition = GAMEDEV_POSITIONS[Math.floor(Math.random() * GAMEDEV_POSITIONS.length)];
  
  // Шаг 3: Заменить еще одно слово-существительное на случайный предмет (с согласованием по падежу)
  const randomObject = RANDOM_OBJECTS[Math.floor(Math.random() * RANDOM_OBJECTS.length)];
  
  // Шаг 4: Используется для генерации изображения (делается позднее в OpenAI сервисе)
  const distortedProverb = distortProverb(originalProverb, gamedevPosition, randomObject);
  
  return {
    original: originalProverb,
    distorted: distortedProverb,
    gamedevPosition,
    randomObject
  };
}

// Функция для искажения пословицы (замена существительных с согласованием по падежу)
function distortProverb(proverb: string, gamedevPosition: string, randomObject: string): string {
  // Замены существительных с согласованием по падежу (шаги 2 и 3 из правил)
  const replacements: Record<string, string> = {
    "Семь раз отмерь, один раз отрежь": `Семь раз ${getObjectInCase(randomObject, 'accusative')} отмерь, один раз ${getPositionInCase(gamedevPosition, 'nominative')} отрежь`,
    "Без труда не выловишь и рыбку из пруда": `Без ${getObjectInCase(randomObject, 'genitive')} не выловишь и ${getPositionInCase(gamedevPosition, 'accusative')} из пруда`,
    "Что посеешь, то и пожнёшь": `Что ${getPositionInCase(gamedevPosition, 'accusative')} посеешь, то и ${getObjectInCase(randomObject, 'accusative')} пожнёшь`,
    "Глаза боятся, а руки делают": `${capitalizeFirst(getObjectInCase(randomObject, 'nominative'))} боится, а ${getPositionInCase(gamedevPosition, 'nominative')} делает`,
    "Дарёному коню в зубы не смотрят": `Дарёному ${getPositionInCase(gamedevPosition, 'dative')} в зубы не смотрят на ${getObjectInCase(randomObject, 'accusative')}`,
    "Утро вечера мудренее": `${capitalizeFirst(getObjectInCase(randomObject, 'nominative'))} вечера мудренее чем ${getPositionInCase(gamedevPosition, 'nominative')}`,
    "На воре шапка горит": `На ${getPositionInCase(gamedevPosition, 'prepositional')} ${getObjectInCase(randomObject, 'nominative')} горит`,
    "Тише едешь — дальше будешь": `Тише ${getObjectInCase(randomObject, 'instrumental')} едешь — дальше ${getPositionInCase(gamedevPosition, 'nominative')} будешь`,
    "Не всё то золото, что блестит": `Не всё то ${getObjectInCase(randomObject, 'nominative')}, что ${getPositionInCase(gamedevPosition, 'nominative')} блестит`,
    "Слово не воробей, вылетит — не поймаешь": `${capitalizeFirst(getObjectInCase(randomObject, 'nominative'))} не воробей, вылетит — ${getPositionInCase(gamedevPosition, 'nominative')} не поймаешь`,
    "Лучше синица в руках, чем журавль в небе": `Лучше ${getObjectInCase(randomObject, 'nominative')} в руках, чем ${getPositionInCase(gamedevPosition, 'nominative')} в небе`,
    "Волков бояться — в лес не ходить": `${capitalizeFirst(getPositionInCase(gamedevPosition, 'genitive'))} бояться — в ${getObjectInCase(randomObject, 'accusative')} не ходить`,
    "Куй железо, пока горячо": `Куй ${getObjectInCase(randomObject, 'accusative')}, пока ${getPositionInCase(gamedevPosition, 'nominative')} горячо`,
    "Как аукнется, так и откликнется": `Как ${getObjectInCase(randomObject, 'nominative')} аукнется, так и ${getPositionInCase(gamedevPosition, 'nominative')} откликнется`,
    "В тихом омуте черти водятся": `В тихом ${getObjectInCase(randomObject, 'prepositional')} ${getPositionInCase(gamedevPosition, 'nominative')} водятся`,
    "Береги платье снову, а честь смолоду": `Береги ${getObjectInCase(randomObject, 'accusative')} снову, а ${getPositionInCase(gamedevPosition, 'accusative')} смолоду`,
    "Не имей сто рублей, а имей сто друзей": `Не имей сто ${getObjectInCase(randomObject, 'genitive')}, а имей сто ${getPositionInCase(gamedevPosition, 'genitive')}`,
    "Встречают по одёжке, а провожают по уму": `Встречают по ${getObjectInCase(randomObject, 'dative')}, а провожают по ${getPositionInCase(gamedevPosition, 'dative')}`,
    "Терпение и труд всё перетрут": `${capitalizeFirst(getObjectInCase(randomObject, 'nominative'))} и труд всё ${getPositionInCase(gamedevPosition, 'accusative')} перетрут`,
    "После драки кулаками не машут": `После ${getObjectInCase(randomObject, 'genitive')} ${getPositionInCase(gamedevPosition, 'instrumental')} не машут`,
    "Дело мастера боится": `${capitalizeFirst(getObjectInCase(randomObject, 'nominative'))} ${getPositionInCase(gamedevPosition, 'genitive')} боится`
  };

  // Если есть готовый шаблон - используем его
  if (replacements[proverb]) {
    return replacements[proverb];
  }
  
  // Для новых пословиц используем более универсальную замену
  return generateUniversalDistortion(proverb, gamedevPosition, randomObject);
}

// Функции для согласования по падежам (упрощенная версия)
function getObjectInCase(object: string, grammaticalCase: string): string {
  // Согласование предметов по падежам
  const cases: Record<string, Record<string, string>> = {
    // Фрукты
    "яблоко": { nominative: "яблоко", accusative: "яблоко", genitive: "яблока", dative: "яблоку", instrumental: "яблоком", prepositional: "яблоке" },
    "груша": { nominative: "груша", accusative: "грушу", genitive: "груши", dative: "груше", instrumental: "грушей", prepositional: "груше" },
    "банан": { nominative: "банан", accusative: "банан", genitive: "банана", dative: "банану", instrumental: "бананом", prepositional: "банане" },
    "апельсин": { nominative: "апельсин", accusative: "апельсин", genitive: "апельсина", dative: "апельсину", instrumental: "апельсином", prepositional: "апельсине" },
    "лимон": { nominative: "лимон", accusative: "лимон", genitive: "лимона", dative: "лимону", instrumental: "лимоном", prepositional: "лимоне" },
    "вишня": { nominative: "вишня", accusative: "вишню", genitive: "вишни", dative: "вишне", instrumental: "вишней", prepositional: "вишне" },
    "слива": { nominative: "слива", accusative: "сливу", genitive: "сливы", dative: "сливе", instrumental: "сливой", prepositional: "сливе" },
    "персик": { nominative: "персик", accusative: "персик", genitive: "персика", dative: "персику", instrumental: "персиком", prepositional: "персике" },
    // Овощи
    "морковь": { nominative: "морковь", accusative: "морковь", genitive: "моркови", dative: "моркови", instrumental: "морковью", prepositional: "моркови" },
    "картошка": { nominative: "картошка", accusative: "картошку", genitive: "картошки", dative: "картошке", instrumental: "картошкой", prepositional: "картошке" },
    "капуста": { nominative: "капуста", accusative: "капусту", genitive: "капусты", dative: "капусте", instrumental: "капустой", prepositional: "капусте" },
    "огурец": { nominative: "огурец", accusative: "огурец", genitive: "огурца", dative: "огурцу", instrumental: "огурцом", prepositional: "огурце" },
    "помидор": { nominative: "помидор", accusative: "помидор", genitive: "помидора", dative: "помидору", instrumental: "помидором", prepositional: "помидоре" },
    "лук": { nominative: "лук", accusative: "лук", genitive: "лука", dative: "луку", instrumental: "луком", prepositional: "луке" },
    "чеснок": { nominative: "чеснок", accusative: "чеснок", genitive: "чеснока", dative: "чесноку", instrumental: "чесноком", prepositional: "чесноке" },
    "свекла": { nominative: "свекла", accusative: "свеклу", genitive: "свеклы", dative: "свекле", instrumental: "свеклой", prepositional: "свекле" },
    // Инструменты
    "молоток": { nominative: "молоток", accusative: "молоток", genitive: "молотка", dative: "молотку", instrumental: "молотком", prepositional: "молотке" },
    "отвертка": { nominative: "отвертка", accusative: "отвертку", genitive: "отвертки", dative: "отвертке", instrumental: "отверткой", prepositional: "отвертке" },
    "дрель": { nominative: "дрель", accusative: "дрель", genitive: "дрели", dative: "дрели", instrumental: "дрелью", prepositional: "дрели" },
    "пила": { nominative: "пила", accusative: "пилу", genitive: "пилы", dative: "пиле", instrumental: "пилой", prepositional: "пиле" },
    "гвоздь": { nominative: "гвоздь", accusative: "гвоздь", genitive: "гвоздя", dative: "гвоздю", instrumental: "гвоздем", prepositional: "гвозде" },
    "винт": { nominative: "винт", accusative: "винт", genitive: "винта", dative: "винту", instrumental: "винтом", prepositional: "винте" },
    "рубанок": { nominative: "рубанок", accusative: "рубанок", genitive: "рубанка", dative: "рубанку", instrumental: "рубанком", prepositional: "рубанке" },
    "уровень": { nominative: "уровень", accusative: "уровень", genitive: "уровня", dative: "уровню", instrumental: "уровнем", prepositional: "уровне" }
  };
  
  return cases[object]?.[grammaticalCase] || object;
}

function getPositionInCase(position: string, grammaticalCase: string): string {
  // Согласование должностей по падежам
  const cases: Record<string, Record<string, string>> = {
    "программист": { nominative: "программист", accusative: "программиста", genitive: "программиста", dative: "программисту", instrumental: "программистом", prepositional: "программисте" },
    "художник": { nominative: "художник", accusative: "художника", genitive: "художника", dative: "художнику", instrumental: "художником", prepositional: "художнике" },
    "дизайнер": { nominative: "дизайнер", accusative: "дизайнера", genitive: "дизайнера", dative: "дизайнеру", instrumental: "дизайнером", prepositional: "дизайнере" },
    "тестировщик": { nominative: "тестировщик", accusative: "тестировщика", genitive: "тестировщика", dative: "тестировщику", instrumental: "тестировщиком", prepositional: "тестировщике" },
    "продюсер": { nominative: "продюсер", accusative: "продюсера", genitive: "продюсера", dative: "продюсеру", instrumental: "продюсером", prepositional: "продюсере" },
    "аниматор": { nominative: "аниматор", accusative: "аниматора", genitive: "аниматора", dative: "аниматору", instrumental: "аниматором", prepositional: "аниматоре" },
    "композитор": { nominative: "композитор", accusative: "композитора", genitive: "композитора", dative: "композитору", instrumental: "композитором", prepositional: "композиторе" },
    "сценарист": { nominative: "сценарист", accusative: "сценариста", genitive: "сценариста", dative: "сценаристу", instrumental: "сценаристом", prepositional: "сценаристе" },
    "владелец компании": { nominative: "владелец компании", accusative: "владельца компании", genitive: "владельца компании", dative: "владельцу компании", instrumental: "владельцем компании", prepositional: "владельце компании" },
    "менеджер проекта": { nominative: "менеджер проекта", accusative: "менеджера проекта", genitive: "менеджера проекта", dative: "менеджеру проекта", instrumental: "менеджером проекта", prepositional: "менеджере проекта" },
    "левел-дизайнер": { nominative: "левел-дизайнер", accusative: "левел-дизайнера", genitive: "левел-дизайнера", dative: "левел-дизайнеру", instrumental: "левел-дизайнером", prepositional: "левел-дизайнере" },
    "UI-дизайнер": { nominative: "UI-дизайнер", accusative: "UI-дизайнера", genitive: "UI-дизайнера", dative: "UI-дизайнеру", instrumental: "UI-дизайнером", prepositional: "UI-дизайнере" },
    "3D-моделлер": { nominative: "3D-моделлер", accusative: "3D-моделлера", genitive: "3D-моделлера", dative: "3D-моделлеру", instrumental: "3D-моделлером", prepositional: "3D-моделлере" },
    "геймдизайнер": { nominative: "геймдизайнер", accusative: "геймдизайнера", genitive: "геймдизайнера", dative: "геймдизайнеру", instrumental: "геймдизайнером", prepositional: "геймдизайнере" }
  };
  
  return cases[position]?.[grammaticalCase] || position;
}

function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// Универсальная функция для искажения любых пословиц
function generateUniversalDistortion(proverb: string, gamedevPosition: string, randomObject: string): string {
  // Простые паттерны замены для универсальности
  let distorted = proverb;
  
  // Заменяем первое подходящее существительное на случайный предмет (только целые слова)
  const objectWords = ['работа', 'дело', 'время', 'день', 'утро', 'вечер', 'слово', 'человек', 'друг', 'место', 'дом', 'путь', 'железо', 'платье', 'честь', 'рубль', 'одежка', 'ум', 'сани', 'телега', 'заяц', 'камень', 'вода', 'лихо', 'овощ', 'песня', 'каша', 'масло', 'саночки', 'безделье', 'поле', 'воин', 'мать', 'ученье', 'рыбак', 'цыпленок', 'осень'];
  for (const word of objectWords) {
    // Используем регулярное выражение для замены только целых слов
    const regex = new RegExp(`\\b${word}\\b`, 'gi');
    if (regex.test(distorted)) {
      distorted = distorted.replace(regex, getObjectInCase(randomObject, 'nominative'));
      break;
    }
  }
  
  // Заменяем подходящее существительное на должность из геймдева (только целые слова)
  const positionWords = ['мастер', 'учитель', 'товарищ', 'брат', 'сын', 'отец', 'воин', 'рыбак', 'мастера', 'человек', 'человека'];
  for (const word of positionWords) {
    // Используем регулярное выражение для замены только целых слов
    const regex = new RegExp(`\\b${word}\\b`, 'gi');
    if (regex.test(distorted)) {
      distorted = distorted.replace(regex, getPositionInCase(gamedevPosition, 'nominative'));
      break;
    }
  }
  
  // Если замены не произошло, используем стратегию поиска существительных
  if (distorted === proverb) {
    // Находим существительные для замены
    const words = proverb.split(' ');
    let replacements = 0;
    
    for (let i = 0; i < words.length && replacements < 2; i++) {
      const word = words[i].replace(/[,.\-—!?:;]/g, '').toLowerCase();
      
      // Пропускаем служебные слова, наречия, глаголы, прилагательные
      const skipWords = [
        // Служебные слова
        'не', 'и', 'а', 'но', 'или', 'то', 'что', 'как', 'так', 'где', 'куда', 'когда', 'пока', 'если', 'чтобы', 'да', 'нет', 'вот', 'уже', 'еще', 'все', 'всё',
        // Наречия
        'хорошо', 'плохо', 'быстро', 'медленно', 'рано', 'поздно', 'тихо', 'громко', 'далеко', 'близко', 'много', 'мало', 'очень', 'совсем', 'почти', 'вчера', 'сегодня', 'завтра', 'всегда', 'никогда', 'иногда', 'часто', 'редко', 'скоро', 'долго', 'легко', 'тяжело', 'горячо', 'холодно',
        // Глаголы (основные формы)
        'быть', 'есть', 'был', 'была', 'было', 'были', 'будет', 'будешь', 'будем', 'будете', 'будут', 'делать', 'сделать', 'идти', 'ехать', 'лететь', 'жить', 'работать', 'играть', 'учиться', 'говорить', 'думать', 'видеть', 'слышать', 'знать', 'хотеть', 'мочь', 'любить',
        // Прилагательные (краткие)
        'хороший', 'плохой', 'большой', 'маленький', 'новый', 'старый', 'молодой', 'красивый', 'умный', 'глупый',
        // Предлоги  
        'в', 'на', 'за', 'под', 'над', 'перед', 'после', 'до', 'от', 'к', 'по', 'с', 'без', 'для', 'про', 'через', 'между', 'среди', 'около', 'возле'
      ];
      
      // Также пропускаем слова с глагольными окончаниями
      const verbEndings = ['ет', 'ит', 'ать', 'еть', 'уть', 'ють', 'ешь', 'ишь', 'ем', 'им', 'ете', 'ите', 'ут', 'ят'];
      const hasVerbEnding = verbEndings.some(ending => word.endsWith(ending));
      
      if (skipWords.includes(word) || word.length <= 2 || hasVerbEnding) continue;
      
      // Проверяем, что слово похоже на существительное (заканчивается на типичные окончания существительных)
      const nounEndings = ['а', 'я', 'о', 'е', 'ы', 'и', 'ь', 'й', 'ка', 'ко', 'на', 'но', 'та', 'то', 'ша', 'ща', 'ма', 'па', 'ба', 'да', 'га', 'ва', 'за', 'са', 'ра', 'ла'];
      const seemsLikeNoun = nounEndings.some(ending => word.endsWith(ending)) || word.length >= 4;
      
      if (seemsLikeNoun) {
        if (replacements === 0) {
          // Первая замена - случайный предмет
          const punctuation = words[i].match(/[,.\-—!?:;]$/);
          words[i] = getObjectInCase(randomObject, 'nominative') + (punctuation ? punctuation[0] : '');
          replacements++;
        } else if (replacements === 1) {
          // Вторая замена - должность геймдева
          const punctuation = words[i].match(/[,.\-—!?:;]$/);
          words[i] = getPositionInCase(gamedevPosition, 'nominative') + (punctuation ? punctuation[0] : '');
          replacements++;
        }
      }
    }
    
    distorted = words.join(' ');
  }
  
  return distorted;
}

export function getRandomProverbs(count: number): string[] {
  const shuffled = [...RUSSIAN_PROVERBS].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

export function getRandomProverb(): string {
  return RUSSIAN_PROVERBS[Math.floor(Math.random() * RUSSIAN_PROVERBS.length)];
}
