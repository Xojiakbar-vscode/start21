import type { VocabLang } from '../types/vocabGame';

export type AppMessages = {
  docTitle: string;
  backAria: string;
  navHome: string;
  settingsTitle: string;
  settingsSubtitle: string;
  settingsLangLabel: string;
  settingsDirLabel: string;
  settingsDirHint: string;
  settingsAutoVoiceLabel: string;
  settingsAutoVoiceHint: string;
  settingsQuizLimitLabel: string;
  settingsQuizLimitAll: string;
  settingsResetTitle: string;
  settingsResetHint: string;
  settingsResetBtn: string;
  settingsResetConfirmText: string;
  settingsResetConfirmYes: string;
  settingsResetConfirmCancel: string;
  settingsResetDone: string;
  homeTitle: string;
  homeSubtitle: string;
  totalKnownSummary: (known: number, total: number) => string;
  flashTabSubtitle: string;
  quizTabSubtitle: string;
  unitLabel: (id: number) => string;
  unitHeader: (id: number) => string;
  wordsCount: (count: number) => string;
  flashcardsLabel: string;
  quizLabel: string;
  flashcardsDesc: string;
  quizDesc: string;
  quizCompletedUnits: (done: number, total: number) => string;
  filterByTopic: string;
  allTopics: (count: number) => string;
  dirEnToTr: string;
  dirTrToEn: string;
  passLabel: (pass: number, idx: number, total: number) => string;
  knownProgress: (known: number, total: number) => string;
  remainingLabel: (count: number) => string;
  resetWords: string;
  undoBtn: string;
  roundNotice: (pass: number, remaining: number) => string;
  englishSide: string;
  translationSide: string;
  listenTitle: string;
  tapToSeeTranslation: string;
  tapToSeeEnglish: string;
  repeatBtn: string;
  knowBtn: string;
  flashDoneTitle: string;
  flashDoneText: (count: number) => string;
  restartBtn: string;
  goToQuizBtn: string;
  backToUnitsBtn: string;
  chooseEnglishPrompt: string;
  chooseTranslationPrompt: string;
  correctCountLabel: (count: number) => string;
  correctFeedback: (en: string) => string;
  wrongFeedback: (en: string, tr: string) => string;
  seeResultBtn: string;
  nextQuestionBtn: string;
  quizDoneTitle: string;
  quizDoneSummary: (correct: number, total: number) => string;
  retryMistakesBtn: (count: number) => string;
  mistakesHeading: (count: number) => string;
  unitSubtitles: Record<number, string>;
};

const MESSAGES: Record<VocabLang, AppMessages> = {
  uz: {
    docTitle: 'Lingo — Ingliz tili Flashcards va Quiz',
    backAria: 'Orqaga',
    navHome: 'Bosh sahifa',
    settingsTitle: 'Sozlamalar',
    settingsSubtitle: 'Ilova tili, yo‘nalish va mashq parametrlarini sozlang',
    settingsLangLabel: 'Tarjima va interfeys tili',
    settingsDirLabel: 'Tarjima yo‘nalishi',
    settingsDirHint: 'Flashcards va Quiz uchun umumiy yo‘nalish',
    settingsAutoVoiceLabel: 'Avtomatik talaffuz',
    settingsAutoVoiceHint: 'Inglizcha so‘z chiqqanda ovozni avtomatik o‘qish',
    settingsQuizLimitLabel: 'Quizdagi savollar soni',
    settingsQuizLimitAll: 'Hammasi',
    settingsResetTitle: 'Natijalarni tozalash',
    settingsResetHint: 'Barcha yodlangan so‘zlar va Quiz ballarini nolga tushirish',
    settingsResetBtn: 'Barcha natijalarni tozalash',
    settingsResetConfirmText: 'Haqiqatan ham barcha progressni o‘chirmoqchimisiz?',
    settingsResetConfirmYes: 'Ha, tozalash',
    settingsResetConfirmCancel: 'Bekor qilish',
    settingsResetDone: 'Barcha natijalar tozalandi.',
    homeTitle: 'Lingo · Navigate A1',
    homeSubtitle: '10 ta bo‘lim · 531 ta so‘z. O‘rganish rejimini tanlang:',
    totalKnownSummary: (known, total) => `Yodlangan: ${known} / ${total} so‘z`,
    flashTabSubtitle: 'Bo‘limni tanlab so‘zlarni yodlang',
    quizTabSubtitle: 'Bo‘limni tanlab test ishlang',
    unitLabel: id => `BO‘LIM ${id}`,
    unitHeader: id => `Bo‘lim ${id}`,
    wordsCount: count => `${count} ta so‘z`,
    flashcardsLabel: 'Flashcards',
    quizLabel: 'Quiz',
    flashcardsDesc: 'Bilmagan so‘zlaringiz “Bilaman” bosilguncha qayta chiqadi.',
    quizDesc: 'Tanlangan yo‘nalish bo‘yicha bilimingizni testda sinang.',
    quizCompletedUnits: (done, total) => `${done} / ${total} bo‘lim`,
    filterByTopic: 'Mavzu:',
    allTopics: count => `Barchasi (${count})`,
    dirEnToTr: 'Inglizcha → O‘zbekcha',
    dirTrToEn: 'O‘zbekcha → Inglizcha',
    passLabel: (pass, idx, total) => `${pass}-urinish · ${idx}/${total}`,
    knownProgress: (known, total) => `✓ ${known}/${total}`,
    remainingLabel: count => `↺ Qoldi: ${count}`,
    resetWords: '0 dan boshlash',
    undoBtn: 'Bekor qilish',
    roundNotice: (pass, remaining) =>
      `${pass}-urinish: Qolgan ${remaining} ta so‘zni takrorlash`,
    englishSide: 'INGLIZCHA',
    translationSide: 'O‘ZBEKCHA TARJIMASI',
    listenTitle: 'Talaffuzni eshitish',
    tapToSeeTranslation: 'Tarjimasini ko‘rish uchun bosing',
    tapToSeeEnglish: 'Inglizchasini ko‘rish uchun bosing',
    repeatBtn: 'Takrorlash ↺',
    knowBtn: 'Bilaman ✓',
    flashDoneTitle: 'Barcha so‘zlar yodlandi!',
    flashDoneText: count => `Siz ushbu ${count} ta so‘zni to‘liq o‘zlashtirdingiz.`,
    restartBtn: 'Qayta boshlash',
    goToQuizBtn: 'Quiz ishlash →',
    backToUnitsBtn: 'Bo‘limlarga qaytish',
    chooseEnglishPrompt: 'Inglizchasini toping',
    chooseTranslationPrompt: 'O‘zbekcha tarjimasini toping',
    correctCountLabel: count => `To‘g‘ri: ${count}`,
    correctFeedback: en => `To‘g‘ri! ${en}`,
    wrongFeedback: (en, tr) => `To‘g‘ri javob: ${en} — ${tr}`,
    seeResultBtn: 'Natijani ko‘rish',
    nextQuestionBtn: 'Keyingi savol',
    quizDoneTitle: 'Quiz yakunlandi!',
    quizDoneSummary: (correct, total) =>
      `${total} ta savoldan ${correct} tasiga to‘g‘ri javob berdingiz`,
    retryMistakesBtn: count => `Xatolarni ishlash (${count})`,
    mistakesHeading: count => `Xato qilingan so‘zlar (${count} ta)`,
    unitSubtitles: {
      1: 'Ilk uchrashuvlar',
      2: 'Savollar',
      3: 'Odamlar va narsalar',
      4: 'Mening hayotim',
      5: 'Uslub va dizayn',
      6: 'Joylar va sharoitlar',
      7: 'Ko‘nikmalar va qiziqishlar',
      8: 'Bizning o‘tmishimiz',
      9: 'G‘ayrioddiy hikoyalar',
      10: 'Yangi joylar, yangi loyihalar',
    },
  },
  ru: {
    docTitle: 'Lingo — Карточки и тесты по английскому',
    backAria: 'Назад',
    navHome: 'Главная',
    settingsTitle: 'Настройки',
    settingsSubtitle: 'Язык, направление перевода и параметры обучения',
    settingsLangLabel: 'Язык интерфейса и перевода',
    settingsDirLabel: 'Направление перевода',
    settingsDirHint: 'Общее направление для карточек и теста',
    settingsAutoVoiceLabel: 'Автоозвучка',
    settingsAutoVoiceHint: 'Автоматически озвучивать английские слова',
    settingsQuizLimitLabel: 'Количество вопросов в тесте',
    settingsQuizLimitAll: 'Все',
    settingsResetTitle: 'Сброс прогресса',
    settingsResetHint: 'Удалить все выученные слова и результаты тестов',
    settingsResetBtn: 'Сбросить весь прогресс',
    settingsResetConfirmText: 'Вы уверены, что хотите сбросить весь прогресс?',
    settingsResetConfirmYes: 'Да, сбросить',
    settingsResetConfirmCancel: 'Отмена',
    settingsResetDone: 'Весь прогресс сброшен.',
    homeTitle: 'Lingo · Navigate A1',
    homeSubtitle: '10 разделов · 531 слово. Выберите режим обучения:',
    totalKnownSummary: (known, total) => `Выучено: ${known} / ${total} слов`,
    flashTabSubtitle: 'Выберите раздел для изучения слов',
    quizTabSubtitle: 'Выберите раздел для прохождения теста',
    unitLabel: id => `РАЗДЕЛ ${id}`,
    unitHeader: id => `Раздел ${id}`,
    wordsCount: count => `${count} слов`,
    flashcardsLabel: 'Карточки',
    quizLabel: 'Тест',
    flashcardsDesc: 'Незнакомые слова повторяются, пока вы не нажмёте «Знаю».',
    quizDesc: 'Проверьте свои знания в тесте по выбранному направлению.',
    quizCompletedUnits: (done, total) => `${done} / ${total} разделов`,
    filterByTopic: 'Тема:',
    allTopics: count => `Все слова (${count})`,
    dirEnToTr: 'Английский → Русский',
    dirTrToEn: 'Русский → Английский',
    passLabel: (pass, idx, total) => `Круг ${pass} · ${idx}/${total}`,
    knownProgress: (known, total) => `✓ ${known}/${total}`,
    remainingLabel: count => `↺ Осталось: ${count}`,
    resetWords: 'Начать заново',
    undoBtn: 'Отменить',
    roundNotice: (pass, remaining) =>
      `Круг ${pass}: повторяем оставшиеся ${remaining} слов`,
    englishSide: 'АНГЛИЙСКИЙ',
    translationSide: 'ПЕРЕВОД НА РУССКИЙ',
    listenTitle: 'Прослушать произношение',
    tapToSeeTranslation: 'Нажмите, чтобы увидеть перевод',
    tapToSeeEnglish: 'Нажмите, чтобы увидеть слово на английском',
    repeatBtn: 'Повторить ↺',
    knowBtn: 'Знаю ✓',
    flashDoneTitle: 'Все слова выучены!',
    flashDoneText: count => `Вы полностью освоили все ${count} слов.`,
    restartBtn: 'Начать заново',
    goToQuizBtn: 'Перейти к тесту →',
    backToUnitsBtn: 'К списку разделов',
    chooseEnglishPrompt: 'Выберите слово на английском',
    chooseTranslationPrompt: 'Выберите перевод на русский',
    correctCountLabel: count => `Верно: ${count}`,
    correctFeedback: en => `Верно! ${en}`,
    wrongFeedback: (en, tr) => `Правильный ответ: ${en} — ${tr}`,
    seeResultBtn: 'Показать результат',
    nextQuestionBtn: 'Следующий вопрос',
    quizDoneTitle: 'Тест завершён!',
    quizDoneSummary: (correct, total) =>
      `Вы правильно ответили на ${correct} из ${total} вопросов`,
    retryMistakesBtn: count => `Повторить ошибки (${count})`,
    mistakesHeading: count => `Ошибки (${count})`,
    unitSubtitles: {
      1: 'Первые встречи',
      2: 'Вопросы',
      3: 'Люди и вещи',
      4: 'Моя жизнь',
      5: 'Стиль и дизайн',
      6: 'Места и удобства',
      7: 'Навыки и интересы',
      8: 'Наше прошлое',
      9: 'Необычные истории',
      10: 'Новые места, новые проекты',
    },
  },
};

export function getMessages(lang: VocabLang): AppMessages {
  return MESSAGES[lang];
}
