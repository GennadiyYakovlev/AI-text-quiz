// Русскоязычные пословицы и поговорки для викторины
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
  "После драки кулаками не машут"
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

// Функция для генерации искаженной пословицы по правилам
export function generateDistortedProverb(): ProverbData {
  // Шаг 1: Выбираем случайную русскоязычную пословицу
  const originalProverb = RUSSIAN_PROVERBS[Math.floor(Math.random() * RUSSIAN_PROVERBS.length)];
  
  // Шаг 2: Выбираем должность из геймдева
  const gamedevPosition = GAMEDEV_POSITIONS[Math.floor(Math.random() * GAMEDEV_POSITIONS.length)];
  
  // Шаг 3: Выбираем случайный предмет
  const randomObject = RANDOM_OBJECTS[Math.floor(Math.random() * RANDOM_OBJECTS.length)];
  
  // Шаг 4: Заменяем два существительных в пословице
  const distortedProverb = distortProverb(originalProverb, gamedevPosition, randomObject);
  
  return {
    original: originalProverb,
    distorted: distortedProverb,
    gamedevPosition,
    randomObject
  };
}

// Функция для искажения пословицы (замена существительных)
function distortProverb(proverb: string, gamedevPosition: string, randomObject: string): string {
  // Простая замена ключевых слов в пословицах
  const replacements: Record<string, [string, string]> = {
    "Семь раз отмерь, один раз отрежь": [`${gamedevPosition} семь раз отмерь`, `один раз ${randomObject} отрежь`],
    "Без труда не выловишь и рыбку из пруда": [`Без ${randomObject} не выловишь`, `и ${gamedevPosition} из пруда`],
    "Что посеешь, то и пожнёшь": [`Что ${gamedevPosition} посеешь`, `то и ${randomObject} пожнёшь`],
    "Глаза боятся, а руки делают": [`${randomObject} боятся`, `а ${gamedevPosition} делают`],
    "Дарёному коню в зубы не смотрят": [`Дарёному ${gamedevPosition} в зубы`, `${randomObject} не смотрят`],
    "Утро вечера мудренее": [`${randomObject} вечера мудренее`, `${gamedevPosition} утра`],
    "На воре шапка горит": [`На ${gamedevPosition} ${randomObject} горит`, "шапка воре"],
    "Тише едешь — дальше будешь": [`Тише ${randomObject} едешь`, `дальше ${gamedevPosition} будешь`],
    "Не всё то золото, что блестит": [`Не всё то ${randomObject}`, `что ${gamedevPosition} блестит`],
    "Слово не воробей, вылетит — не поймаешь": [`${randomObject} не воробей`, `вылетит — ${gamedevPosition} не поймаешь`],
    "Лучше синица в руках, чем журавль в небе": [`Лучше ${randomObject} в руках`, `чем ${gamedevPosition} в небе`],
    "Волков бояться — в лес не ходить": [`${gamedevPosition} бояться`, `в ${randomObject} не ходить`],
    "Куй железо, пока горячо": [`Куй ${randomObject}`, `пока ${gamedevPosition} горячо`],
    "Как аукнется, так и откликнется": [`Как ${randomObject} аукнется`, `так и ${gamedevPosition} откликнется`],
    "В тихом омуте черти водятся": [`В тихом ${randomObject}`, `${gamedevPosition} водятся`],
    "Береги платье снову, а честь смолоду": [`Береги ${randomObject} снову`, `а ${gamedevPosition} смолоду`],
    "Не имей сто рублей, а имей сто друзей": [`Не имей сто ${randomObject}`, `а имей сто ${gamedevPosition}`],
    "Встречают по одёжке, а провожают по уму": [`Встречают по ${randomObject}`, `а провожают по ${gamedevPosition}`],
    "Терпение и труд всё перетрут": [`${randomObject} и труд`, `всё ${gamedevPosition} перетрут`],
    "После драки кулаками не машут": [`После ${randomObject}`, `${gamedevPosition} не машут`]
  };

  if (replacements[proverb]) {
    const [first, second] = replacements[proverb];
    return `${first}, ${second}`;
  }
  
  // Если точного соответствия нет, делаем простую замену первых двух найденных существительных
  return proverb.replace(/\b\w+\b/, randomObject).replace(/\b\w+\b/, gamedevPosition);
}

export function getRandomProverbs(count: number): string[] {
  const shuffled = [...RUSSIAN_PROVERBS].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

export function getRandomProverb(): string {
  return RUSSIAN_PROVERBS[Math.floor(Math.random() * RUSSIAN_PROVERBS.length)];
}
