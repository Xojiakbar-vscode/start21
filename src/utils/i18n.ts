import type { VocabLang } from '../types/vocabGame';

export type AppMessages = {
  docTitle: string;
  backAria: string;
  navHome: string;
  homeTitle: string;
  homeSubtitle: string;
  totalUnitsDone: (doneStages: number, totalStages: number) => string;
  flashTabSubtitle: string;
  quizTabSubtitle: string;
  stagesShort: (done: number, total: number) => string;
  unitLabel: (id: number) => string;
  unitHeader: (id: number) => string;
  wordsCount: (count: number) => string;
  flashcardsLabel: string;
  quizLabel: string;
  flashcardsDesc: string;
  quizDesc: string;
  selectedWordsCount: (count: number) => string;
  filterByTopic: string;
  allTopics: (count: number) => string;
  stageCycleSummary: string;
  stagesEnToTr: string;
  stagesTrToEn: string;
  stageBadge: (stage: number, total: number) => string;
  passLabel: (pass: number, idx: number, total: number) => string;
  knownProgress: (known: number, total: number) => string;
  remainingLabel: (count: number) => string;
  autoVoiceOn: string;
  autoVoiceOff: string;
  resetStage: string;
  undoBtn: string;
  roundNotice: (pass: number, remaining: number) => string;
  englishSide: string;
  translationSide: string;
  listenTitle: string;
  tapToSeeTranslation: string;
  tapToSeeEnglish: string;
  repeatBtn: string;
  knowBtn: string;
  stageDoneTitle: (stage: number) => string;
  stageDoneText: (count: number) => string;
  topicDoneTitle: string;
  topicDoneText: (count: number) => string;
  backToAllWordsBtn: string;
  allStagesDoneTitle: string;
  allStagesDoneText: (count: number) => string;
  nextStageBtn: (nextStage: number) => string;
  restartStageBtn: string;
  restartFromOneBtn: string;
  goToQuizBtn: string;
  backToUnitBtn: string;
  chooseEnglishPrompt: string;
  chooseTranslationPrompt: string;
  correctCountLabel: (count: number) => string;
  correctFeedback: (en: string) => string;
  wrongFeedback: (en: string, tr: string) => string;
  seeResultBtn: string;
  nextQuestionBtn: string;
  quizDoneTitle: string;
  quizDoneSummary: (correct: number, total: number) => string;
  quizStagePassed: string;
  quizStageNeed70: string;
  retryMistakesBtn: (count: number) => string;
  mistakesHeading: (count: number) => string;
  allCountLabel: (count: number) => string;
  countOption: (count: number) => string;
  unitSubtitles: Record<number, string>;
};

const MESSAGES: Record<VocabLang, AppMessages> = {
  uz: {
    docTitle: 'Lingo — Ingliz tili Flashcards va Quiz',
    backAria: 'Orqaga',
    navHome: 'Bosh sahifa',
    homeTitle: 'Lingo · Navigate A1',
    homeSubtitle: '10 ta bo‘lim · 531 ta so‘z. O‘rganish uchun rejimni tanlang:',
    totalUnitsDone: (done, total) => `Umumiy progress: ${done} / ${total}`,
    flashTabSubtitle: 'Flashcards uchun bo‘limni (1–10) tanlang',
    quizTabSubtitle: 'Quiz uchun bo‘limni (1–10) tanlang',
    stagesShort: (done, total) => `${done}/${total} bosqich`,
    unitLabel: id => `BO‘LIM ${id}`,
    unitHeader: id => `Bo‘lim ${id}`,
    wordsCount: count => `${count} ta so‘z`,
    flashcardsLabel: 'Flashcards',
    quizLabel: 'Quiz',
    flashcardsDesc:
      'Bilmagan so‘zlaringiz “Bilaman” bosilguncha qayta-qayta chiqaveradi.',
    quizDesc: '1–5-bosqich: Inglizcha → O‘zbekcha · 6–10-bosqich: O‘zbekcha → Inglizcha.',
    selectedWordsCount: count => `Tanlangan so‘zlar: ${count} ta`,
    filterByTopic: 'Mavzu bo‘yicha tanlash:',
    allTopics: count => `Barchasi (${count})`,
    stageCycleSummary: '10 bosqichli takrorlash tizimi',
    stagesEnToTr: '1–5-bosqich: Inglizcha → O‘zbekcha',
    stagesTrToEn: '6–10-bosqich: O‘zbekcha → Inglizcha',
    stageBadge: (stage, total) => `${stage}/${total}-bosqich`,
    passLabel: (pass, idx, total) => `${pass}-urinish · ${idx}/${total}`,
    knownProgress: (known, total) => `✓ ${known}/${total}`,
    remainingLabel: count => `↺ Qoldi: ${count}`,
    autoVoiceOn: 'Avto-ovoz: Yoqilgan',
    autoVoiceOff: 'Avto-ovoz: O‘chiq',
    resetStage: 'Bosqichni 0 dan boshlash',
    undoBtn: 'Oldingini bekor qilish',
    roundNotice: (pass, remaining) =>
      `${pass}-urinish: Qolgan ${remaining} ta so‘zni takrorlash`,
    englishSide: 'INGLIZCHA',
    translationSide: 'O‘ZBEKCHA TARJIMASI',
    listenTitle: 'Talaffuzni eshitish',
    tapToSeeTranslation: 'Tarjimasini ko‘rish uchun bosing',
    tapToSeeEnglish: 'Inglizchasini ko‘rish uchun bosing',
    repeatBtn: 'Takrorlash ↺',
    knowBtn: 'Bilaman ✓',
    stageDoneTitle: stage => `${stage}-bosqich yakunlandi!`,
    stageDoneText: count => `Ushbu bosqichdagi barcha ${count} ta so‘zni yodladingiz.`,
    topicDoneTitle: 'Mavzu so‘zlari yodlandi!',
    topicDoneText: count =>
      `Tanlangan mavzudagi ${count} ta so‘zni yodladingiz. Bosqich to‘liq yopilishi uchun bo‘limning barcha so‘zlarini o‘qing.`,
    backToAllWordsBtn: 'Bo‘limning barcha so‘zlariga o‘tish',
    allStagesDoneTitle: 'Tabriklaymiz! Barcha 10 bosqich tugadi!',
    allStagesDoneText: count =>
      `Siz ${count} ta so‘zni 5 marta Inglizcha → O‘zbekcha va 5 marta O‘zbekcha → Inglizcha takrorlab chiqdingiz.`,
    nextStageBtn: nextStage => `${nextStage}-bosqichga o‘tish →`,
    restartStageBtn: 'Shu bosqichni qayta boshlash',
    restartFromOneBtn: '1-bosqichdan qayta boshlash',
    goToQuizBtn: 'Quiz ishlash →',
    backToUnitBtn: 'Bo‘limga qaytish',
    chooseEnglishPrompt: 'Inglizcha tarjimasini toping',
    chooseTranslationPrompt: 'O‘zbekcha tarjimasini toping',
    correctCountLabel: count => `To‘g‘ri: ${count}`,
    correctFeedback: en => `To‘g‘ri! ${en}`,
    wrongFeedback: (en, tr) => `To‘g‘ri javob: ${en} — ${tr}`,
    seeResultBtn: 'Natijani ko‘rish',
    nextQuestionBtn: 'Keyingi savol',
    quizDoneTitle: 'Quiz yakunlandi!',
    quizDoneSummary: (correct, total) =>
      `${total} ta savoldan ${correct} tasiga to‘g‘ri javob berdingiz`,
    quizStagePassed: '✓ Bosqich muvaffaqiyatli topshirildi!',
    quizStageNeed70: 'Bosqich yopilishi uchun kamida 70% to‘plang.',
    retryMistakesBtn: count => `Xatolarni ishlash (${count})`,
    mistakesHeading: count => `Xato qilingan so‘zlar (${count} ta)`,
    allCountLabel: count => `Hammasi (${count})`,
    countOption: count => `${count} ta`,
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
    homeTitle: 'Lingo · Navigate A1',
    homeSubtitle: '10 разделов · 531 слово. Выберите режим обучения:',
    totalUnitsDone: (done, total) => `Общий прогресс: ${done} / ${total}`,
    flashTabSubtitle: 'Выберите раздел (1–10) для карточек',
    quizTabSubtitle: 'Выберите раздел (1–10) для теста',
    stagesShort: (done, total) => `${done}/${total} этапов`,
    unitLabel: id => `РАЗДЕЛ ${id}`,
    unitHeader: id => `Раздел ${id}`,
    wordsCount: count => `${count} слов`,
    flashcardsLabel: 'Карточки',
    quizLabel: 'Тест',
    flashcardsDesc:
      'Незнакомые слова будут повторяться, пока вы не отметите все как выученные.',
    quizDesc: 'Этапы 1–5: Англ → Рус · Этапы 6–10: Рус → Англ.',
    selectedWordsCount: count => `Выбрано слов: ${count}`,
    filterByTopic: 'Фильтр по теме:',
    allTopics: count => `Все слова (${count})`,
    stageCycleSummary: 'Цикл из 10 повторений',
    stagesEnToTr: 'Этапы 1–5: Английский → Русский',
    stagesTrToEn: 'Этапы 6–10: Русский → Английский',
    stageBadge: (stage, total) => `Этап ${stage}/${total}`,
    passLabel: (pass, idx, total) => `Круг ${pass} · ${idx}/${total}`,
    knownProgress: (known, total) => `✓ ${known}/${total}`,
    remainingLabel: count => `↺ Осталось: ${count}`,
    autoVoiceOn: 'Автоозвучка: Вкл',
    autoVoiceOff: 'Автоозвучка: Выкл',
    resetStage: 'Начать этап заново',
    undoBtn: 'Отменить шаг',
    roundNotice: (pass, remaining) =>
      `Круг ${pass}: повторяем оставшиеся ${remaining} слов`,
    englishSide: 'АНГЛИЙСКИЙ',
    translationSide: 'ПЕРЕВОД НА РУССКИЙ',
    listenTitle: 'Прослушать произношение',
    tapToSeeTranslation: 'Нажмите, чтобы увидеть перевод',
    tapToSeeEnglish: 'Нажмите, чтобы увидеть слово на английском',
    repeatBtn: 'Повторить ↺',
    knowBtn: 'Знаю ✓',
    stageDoneTitle: stage => `Этап ${stage} завершён!`,
    stageDoneText: count => `Вы выучили все ${count} слов на этом этапе.`,
    topicDoneTitle: 'Слова темы выучены!',
    topicDoneText: count =>
      `Вы выучили ${count} слов выбранной темы. Чтобы закрыть этап целиком, изучите все слова раздела.`,
    backToAllWordsBtn: 'Ко всем словам раздела',
    allStagesDoneTitle: 'Поздравляем! Все 10 этапов пройдены!',
    allStagesDoneText: count =>
      `Вы повторили ${count} слов 5 раз (Англ → Рус) и 5 раз (Рус → Англ).`,
    nextStageBtn: nextStage => `Перейти к этапу ${nextStage} →`,
    restartStageBtn: 'Повторить этот этап',
    restartFromOneBtn: 'Начать заново с 1-го этапа',
    goToQuizBtn: 'Перейти к тесту →',
    backToUnitBtn: 'Вернуться в раздел',
    chooseEnglishPrompt: 'Выберите перевод на английский',
    chooseTranslationPrompt: 'Выберите перевод на русский',
    correctCountLabel: count => `Верно: ${count}`,
    correctFeedback: en => `Верно! ${en}`,
    wrongFeedback: (en, tr) => `Правильный ответ: ${en} — ${tr}`,
    seeResultBtn: 'Показать результат',
    nextQuestionBtn: 'Следующий вопрос',
    quizDoneTitle: 'Тест завершён!',
    quizDoneSummary: (correct, total) =>
      `Вы правильно ответили на ${correct} из ${total} вопросов`,
    quizStagePassed: '✓ Этап успешно пройден!',
    quizStageNeed70: 'Для прохождения этапа наберите минимум 70%.',
    retryMistakesBtn: count => `Повторить ошибки (${count})`,
    mistakesHeading: count => `Ошибки (${count})`,
    allCountLabel: count => `Все (${count})`,
    countOption: count => `${count} шт.`,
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
