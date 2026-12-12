/* ==========================================================================
   CYBERBOOKS ACADEMY — CORE ENGINE (app.js)
   - Rich Dark Purple Default Theme (#120822 / #1E0F38 / #7C3AED / #A855F7)
   - Futuristic Cyber-Reticle / Diamond GPU Pointer & Scroll-Reveal Observer
   - User Registration & Login + Gated "Upload Book" (hidden for guests)
   - Left Sidebar: In-Progress Books Only + Mandatory Pinned First Book
   - My Books Split (In-Progress vs Completed) + Friend PvP Challenge Links
   - Stable 15s Result Reveal with Liquid Plasma Reactor Capsule ONLY
   - Persistent Progress & True Cumulative "Average Statistical Knowledge"
   ========================================================================== */

/* ==========================================================================
   🔑 API KEY CONFIGURATION — PASTE YOUR API KEY HERE (Lines 16–20)
   ========================================================================== */
const API_CONFIG = {
  // >>> PASTE YOUR API KEY INSIDE THE QUOTES BELOW <<<
  API_KEY: 'PASTE_YOUR_API_KEY_HERE',
  // Optional: If using your own backend server or AI endpoint, paste its base URL here:
  API_BASE_URL: 'https://generativelanguage.googleapis.com/v1beta',
  MODEL_NAME: 'gemini-2.5-flash'
};

/**
 * Helper ready for API calls once you paste your API_KEY above.
 */
async function callPlatformApi(endpointPath, payload = {}) {
  if (!API_CONFIG.API_KEY || API_CONFIG.API_KEY === 'PASTE_YOUR_API_KEY_HERE') {
    console.warn('[CyberBooks API] Paste your API key in app.js -> API_CONFIG.API_KEY (line 16).');
    return null;
  }
  const url = `${API_CONFIG.API_BASE_URL}/${endpointPath}?key=${encodeURIComponent(API_CONFIG.API_KEY)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

const MANDATORY_BOOK_ID = 'book-official-1';

const STORAGE_KEYS = {
  LANG: 'cyber_v3_lang',
  THEME: 'cyber_v3_theme',
  LITE_ANIM: 'cyber_v3_lite_anim',
  SFX_ENABLED: 'cyber_v3_sfx',
  AUDIO_SPEED: 'cyber_v3_audio_speed',
  BOOKS: 'cyber_v3_books',
  USERS: 'cyber_v3_users',
  SESSION: 'cyber_v3_session',
  USER_DATA_MAP: 'cyber_v3_userdata_map', // Persistent progress, attemptHistory & myBookIds per userId!
  ACTIVE_BOOK: 'cyber_v3_active_book',
  ACTIVE_CHAPTER: 'cyber_v3_active_chapter',
  QUIZ_LIMIT: 'cyber_v3_quiz_limit',
  ADMIN_AUTH: 'cyber_v3_admin_auth',
  ADMIN_PASS: 'cyber_v3_admin_pass'
};

/* ==========================================================================
   1. BILINGUAL UI DICTIONARY (UZBEK & RUSSIAN)
   ========================================================================== */
const UI_TEXT = {
  uz: {
    appTitle: "CyberBooks Academy",
    appSubtitle: "Kiberxavfsizlik kursi, audio ma'ruzalar va statistik baholash",
    navCatalog: "Katalog va Kurs",
    navMyBooks: "Mening kitoblarim",
    navUpload: "Kitob yuklash (+)",
    navReview: "Tahlil",
    settingsBtn: "Sozlamalar",
    authBtnLogin: "Kirish / Ro'yxatdan o'tish",
    authLogout: "Chiqish",
    statAvgLabel: "O'rtacha statistik bilim:",
    catalogTitle: "Kiberxavfsizlik katalogi",
    catalogSubtitle: "Barcha rasmiy va hamjamiyat kitoblarini ko'ring hamda ularni 'Mening kitoblarim' oynasiga qo'shing.",
    myBooksTitle: "Mening kitoblarim",
    myBooksSubtitle: "Siz o'qiyotgan va yakunlagan barcha kiberxavfsizlik kitoblarini bir joyda boshqaring hamda do'stlaringizni bellashuvga chorlang.",
    addToMyBooks: "+ Mening kitoblarimga",
    inMyBooks: "✓ Mening kitoblarimda",
    openReaderBtn: "O'qishni davom ettirish",
    removeFromShelf: "Javondan olish",
    inProgressBooksTitle: "📖 O'qilayotgan kitoblar",
    completedBooksTitle: "🏆 Yakunlangan kitoblar",
    completedBooksSubtitle: "To'liq yakunlangan kitoblar — do'stingizga havola yuborib, kim kuchliroq bilishini sinab ko'ring!",
    noCompletedBooksYet: "Hozircha to'liq yakunlangan kitoblar yo'q. Kitobning barcha boblarini yakunlab, do'stlarni bellashuvga chorlang!",
    otherCatalogBooksTitle: "✨ Katalogdagi boshqa kiberxavfsizlik kitoblari",
    challengeFriendBtn: "⚔️ Do'stni chorlash",
    challengeModalTitle: "⚔️ Do'stni bellashuvga chorlash",
    challengeModalDesc: "Ushbu havolani do'stingizga yuboring. U aynan shu kitob bo'yicha test topshiradi va natijangiz bilan bellashadi!",
    challengeYourNameLabel: "Ismingiz (Raqib ko'radigan ism):",
    challengeCopyBtn: "📋 Havolani nusxalash",
    challengeCopiedMsg: "✓ Havola nusxalandi!",
    challengeOpenLinkBtn: "⚔️ Sinab ko'rish",
    challengeBannerPrefix: "⚔️ Do'st bellashuvi:",
    pvpWinTitle: "🏆 G'ALABA! Siz raqibingizdan ustun keldingiz!",
    pvpTieTitle: "🤝 DURANG! Ikkalangiz ham teng natija ko'rsatdingiz!",
    pvpLoseTitle: "⚔️ RAQIB G'ALABA QOZONDI! Qayta urinib ko'ring!",
    challengeBackBtn: "⚔️ Qayta chaqirish (Havola yaratish)",
    mandatoryBadge: "★ MAJBURIY",
    allInProgressDone: "Barcha kitoblar yakunlandi! 🎉",
    chaptersTitle: "Kurs boblari / Mavzular",
    completedCount: "Yakunlangan:",
    totalMistakesLabel: "Jami xatolar:",
    lockedChapterMsg: "Avvalgi bobni (>= 70% bilan yoki 2-urinish orqali) yakunlang!",
    statusNotStarted: "Topshirilmagan",
    statusPassed: "O'tdi (>= 70%)",
    statusFailedAttempt1: "O'tmadi (< 70%) — Qayta topshirish",
    statusUnlockedAttempt2: "2-urinish yakunlandi (Keyingi bob ochildi)",
    attemptsWord: "urinish",
    mistakesWord: "xato",
    pointsWord: "ball",
    audioPlayerTitle: "Audio ma'ruza va Ovozli o'qish (TTS)",
    audioReady: "Tinglashga tayyor",
    audioPlaying: "Ijro etilmoqda...",
    audioPaused: "Pauza",
    ttsPlay: "Tinglash",
    ttsPause: "Pauza",
    ttsStop: "To'xtatish",
    startTestBtn: "Bob testini boshlash",
    retakeMandatoryBtn: "2-urinish (Majburiy qayta topshirish)",
    retakeOptionalBtn: "Testni qayta topshirish",
    reviewBtn: "Mantiqiy tahlil",
    nextChapterBtn: "Keyingi bobga o'tish",
    nextChapterLockedBtn: "Keyingi bob qulflangan (< 70%)",
    passRuleNotice: "O'tish chegarasi: 70% dan kam (< 70%) O'TMAYDI. Aynan 70% O'TADI! 70% dan yuqori O'TADI!",
    scaleRefTitle: "Baholash shkalasi (70% va undan yuqori — O'TADI!)",
    finalReportTitle: "O'rtacha statistik bilim hisoboti (Doimiy saqlanadi)",
    finalAvgKpi: "O'rtacha statistik bilim (%)",
    finalPtsKpi: "10 ballik statistik o'rtacha",
    finalAttemptsKpi: "Jami urinishlar soni",
    finalPassedKpi: "O'tilgan boblar (>= 70%)",
    colTopic: "Bob / Mavzu",
    colScore10: "10 ballik",
    colPercent: "Foiz (%)",
    colAttempts: "Urinishlar",
    colMistakes: "Xatolar",
    colStatus: "Holati",
    colAction: "Amal",
    /* Exam & 15s Reveal */
    topSliderTitle: "Plazma energiya kapsulasi",
    questionProgress: "Savol",
    attemptBadge1: "1-urinish",
    attemptBadge2: "2-urinish (Yo'naltiruvchi izohlar)",
    guidedClueHeader: "Mantiqiy yo'naltiruvchi izoh:",
    nextQuestionBtn: "Keyingi savol",
    finishExamBtn: "Testni yakunlash (Natijani hisoblash)",
    badScoreHeadline: "Natija 70% dan past — O'TMADI!",
    goodScoreHeadline: "Ajoyib! Testdan muvaffaqiyatli O'TDINGIZ!",
    exact70Headline: "Aynan 70% — Testdan O'TDINGIZ!",
    suspensePhase1: "🔍 Javoblar tahlil qilinmoqda...",
    suspensePhase2: "📊 Aniqlik va ballar hisoblanmoqda...",
    suspensePhase3: "⚡ 70% o'tish chegarasi tekshirilmoqda...",
    suspensePhase4: "🎯 Yakuniy statistik natija muhrlanmoqda...",
    suspenseSkipBtn: "15s animatsiyani o'tkazib yuborish",
    statCardTitle: "O'rtacha statistik bilim (Barcha urinishlar bo'yicha)",
    bookFinishedBanner: "🎉 TABRIKLAYMIZ! Ushbu kiberxavfsizlik kursini to'liq yakunladingiz!",
    attempt1FailPolicy: "1-urinish 70% dan kam bo'lgani uchun keyingi bob qulflangan. 2-urinishda savollar aralashtiriladi va izohlar ko'rsatiladi.",
    attempt2DonePolicy: "2-urinish yakunlandi. Natija o'rtacha statistik bilimingizga saqlandi va keyingi bob ochildi.",
    passPolicyMsg: "Tabriklaymiz! >= 70% natija bilan keyingi bob silliq ochildi.",
    backToReaderBtn: "Kursga qaytish",
    /* Settings Modal */
    settingsModalTitle: "Sozlamalar",
    settingsThemeLabel: "Tungi to'q binafsha rejim (Dark Purple)",
    settingsLangLabel: "Interfeys tili (O'zbek / Rus)",
    settingsLangHint: "Boshqa foydalanuvchilar yuklagan ruscha kitoblar asl rus tilida qoladi.",
    settingsSpeedLabel: "Standart audio tezligi",
    settingsSfxLabel: "Test natijasi tovush effektlari (SFX)",
    settingsAnimLabel: "Animatsiya unumdorligi",
    settingsAnimFull: "To'liq (GPU)",
    settingsAnimLite: "Yengil (Lite)",
    settingsCloseBtn: "Saqlash va yopish",
    hiddenAdminFooterNote: "Tizim boshqaruvi",
    hiddenAdminLinkText: "Admin Panel →",
    /* Auth Modal & Upload Gate */
    authTitle: "Hisobga kirish yoki Ro'yxatdan o'tish",
    authTabLogin: "Kirish",
    authTabRegister: "Ro'yxatdan o'tish",
    authGuestNote: "Kiberxavfsizlik kitoblarini yuklash va natijalarni hisobingizda saqlash uchun ro'yxatdan o'ting.",
    uploadLockedTitle: "🔒 Kitob yuklash faqat ro'yxatdan o'tgan foydalanuvchilar uchun",
    uploadLockedDesc: "O'z kiberxavfsizlik kitobingiz, audio ma'ruzalaringiz va testlaringizni yuklash uchun avval hisob yarating yoki tizimga kiring.",
    uploadPageTitle: "Yangi kiberxavfsizlik kitobi, audio va testlarni yuklash",
    uploadPageSubtitle: "Yuklangan kitob o'z asl tilida saqlanadi va barcha o'quvchilar uchun Katalogda hamda 'Mening kitoblarim' bo'limida ko'rinadi.",
    cyberOnlyBadge: "FAQAT KIBERXAVFSIZLIK KITOBLARI QABUL QILINADI",
    reviewPageTitle: "Test tahlili va mantiqiy muhokama",
    reviewPageSubtitle: "To'g'ri javob harfi oshkor qilinmaydi — maqsad mavzu mohiyatini mustahkamlash.",
    adminLoginTitle: "Administrator boshqaruv paneli",
    adminLoginSubtitle: "Rasmiy va hamjamiyat kitoblari uchun audio fayllar (.mp3/.wav) hamda testlarni yuklash",
    adminSaveToast: "O'zgarishlar saqlandi!"
  },
  ru: {
    appTitle: "CyberBooks Academy",
    appSubtitle: "Курсы по кибербезопасности, аудиолекции и статистическая оценка",
    navCatalog: "Каталог и Курс",
    navMyBooks: "Мои книги",
    navUpload: "Загрузить книгу (+)",
    navReview: "Разбор",
    settingsBtn: "Настройки",
    authBtnLogin: "Вход / Регистрация",
    authLogout: "Выйти",
    statAvgLabel: "Среднее статистическое знание:",
    catalogTitle: "Каталог курсов по кибербезопасности",
    catalogSubtitle: "Выбирайте официальные и пользовательские книги по кибербезопасности и добавляйте их в окно «Мои книги».",
    myBooksTitle: "Мои книги",
    myBooksSubtitle: "Управляйте книгами в процессе и полностью изученными книгами — отправляйте друзьям вызовы на дуэль знаний!",
    addToMyBooks: "+ В «Мои книги»",
    inMyBooks: "✓ В «Моих книгах»",
    openReaderBtn: "Открыть и читать",
    removeFromShelf: "Убрать с полки",
    inProgressBooksTitle: "📖 Изучаемые книги",
    completedBooksTitle: "🏆 Изученные книги",
    completedBooksSubtitle: "Полностью завершённые книги — отправьте вызов другу и проверьте, кто знает материал лучше!",
    noCompletedBooksYet: "Пока нет полностью изученных книг. Завершите все главы книги, чтобы открыть вызов друзьям!",
    otherCatalogBooksTitle: "✨ Другие книги из каталога",
    challengeFriendBtn: "⚔️ Вызвать друга",
    challengeModalTitle: "⚔️ Вызвать друга на дуэль знаний",
    challengeModalDesc: "Отправьте эту ссылку другу. Он пройдёт тест по этой книге и сравнит свой результат с вашим!",
    challengeYourNameLabel: "Ваше имя (отобразится сопернику):",
    challengeCopyBtn: "📋 Скопировать ссылку",
    challengeCopiedMsg: "✓ Ссылка скопирована!",
    challengeOpenLinkBtn: "⚔️ Проверить ссылку",
    challengeBannerPrefix: "⚔️ Дуэль знаний:",
    pvpWinTitle: "🏆 ПОБЕДА! Вы превзошли результат соперника!",
    pvpTieTitle: "🤝 НИЧЬЯ! Вы показали одинаково высокий результат!",
    pvpLoseTitle: "⚔️ СОПЕРНИК ВПЕРЕДИ! Попробуйте улучшить результат!",
    challengeBackBtn: "⚔️ Вызвать в ответ (Ссылка)",
    mandatoryBadge: "★ ОБЯЗАТЕЛЬНАЯ",
    allInProgressDone: "Все книги успешно завершены! 🎉",
    chaptersTitle: "Главы и разделы курса",
    completedCount: "Завершено:",
    totalMistakesLabel: "Всего ошибок:",
    lockedChapterMsg: "Завершите предыдущую главу (>= 70% или после 2-й попытки)!",
    statusNotStarted: "Не сдано",
    statusPassed: "Сдано (>= 70%)",
    statusFailedAttempt1: "Не сдано (< 70%) — Пересдача",
    statusUnlockedAttempt2: "Попытка 2 завершена (Доступ открыт)",
    attemptsWord: "попыт.",
    mistakesWord: "ошиб.",
    pointsWord: "балл.",
    audioPlayerTitle: "Аудиолекция и Озвучивание (TTS)",
    audioReady: "Готово к воспроизведению",
    audioPlaying: "Воспроизведение...",
    audioPaused: "Пауза",
    ttsPlay: "Слушать",
    ttsPause: "Пауза",
    ttsStop: "Стоп",
    startTestBtn: "Начать тест по главе",
    retakeMandatoryBtn: "Попытка 2 (Обязательная пересдача)",
    retakeOptionalBtn: "Пересдать тест",
    reviewBtn: "Логический разбор",
    nextChapterBtn: "К следующей главе",
    nextChapterLockedBtn: "Следующая глава закрыта (< 70%)",
    passRuleNotice: "Порог прохождения: Меньше 70% (< 70%) НЕ ПРОХОДИТ. Ровно 70% ПРОХОДИТ! Больше 70% ПРОХОДИТ!",
    scaleRefTitle: "Шкала оценивания (70% и выше — ПРОХОДИТ!)",
    finalReportTitle: "Отчёт: Среднее статистическое знание (Сохраняется постоянно)",
    finalAvgKpi: "Среднее статистическое знание (%)",
    finalPtsKpi: "Средний статистический балл (/10)",
    finalAttemptsKpi: "Всего попыток прохождения",
    finalPassedKpi: "Сдано глав (>= 70%)",
    colTopic: "Глава / Тема",
    colScore10: "Из 10",
    colPercent: "Процент (%)",
    colAttempts: "Попытки",
    colMistakes: "Ошибки",
    colStatus: "Статус",
    colAction: "Действие",
    /* Exam & 15s Reveal */
    topSliderTitle: "Плазменная энергокапсула",
    questionProgress: "Вопрос",
    attemptBadge1: "Попытка 1",
    attemptBadge2: "Попытка 2 (С подсказками)",
    guidedClueHeader: "Концептуальная подсказка:",
    nextQuestionBtn: "Следующий вопрос",
    finishExamBtn: "Завершить тест (Подсчитать результат)",
    badScoreHeadline: "Результат ниже 70% — НЕ СДАНО!",
    goodScoreHeadline: "Поздравляем! Вы успешно СДАЛИ тест!",
    exact70Headline: "Ровно 70% — Тест успешно СДАН!",
    suspensePhase1: "🔍 Анализируем ваши ответы...",
    suspensePhase2: "📊 Вычисляем точность и баллы...",
    suspensePhase3: "⚡ Проверяем проходной порог 70%...",
    suspensePhase4: "🎯 Фиксируем итоговый статистический результат...",
    suspenseSkipBtn: "Пропустить 15с анимацию",
    statCardTitle: "Среднее статистическое знание (По всем попыткам)",
    bookFinishedBanner: "🎉 ПОЗДРАВЛЯЕМ! Вы полностью завершили этот курс по кибербезопасности!",
    attempt1FailPolicy: "Попытка 1 ниже 70% — следующая глава закрыта. Во 2-й попытке вопросы перемешиваются и даются подсказки.",
    attempt2DonePolicy: "Попытка 2 завершена. Результат записан в ваше среднее статистическое знание, доступ открыт.",
    passPolicyMsg: "Отлично! Результат >= 70% — всё плавно переходит к следующей главе.",
    backToReaderBtn: "Вернуться к курсу",
    /* Settings Modal */
    settingsModalTitle: "Настройки",
    settingsThemeLabel: "Тёмно-фиолетовая тема (Dark Purple)",
    settingsLangLabel: "Язык интерфейса (Узбекский / Русский)",
    settingsLangHint: "Книги, загруженные на русском языке, сохраняют оригинальный русский язык.",
    settingsSpeedLabel: "Скорость воспроизведения аудио",
    settingsSfxLabel: "Звуковые эффекты результата (SFX)",
    settingsAnimLabel: "Производительность анимаций",
    settingsAnimFull: "Полные (GPU)",
    settingsAnimLite: "Лёгкий (Lite)",
    settingsCloseBtn: "Сохранить и закрыть",
    hiddenAdminFooterNote: "Служебный раздел",
    hiddenAdminLinkText: "Админ-панель →",
    /* Auth Modal & Upload Gate */
    authTitle: "Вход в аккаунт или Регистрация",
    authTabLogin: "Вход",
    authTabRegister: "Регистрация",
    authGuestNote: "Зарегистрируйтесь и войдите, чтобы открыть загрузку книг по кибербезопасности и сохранить статистику.",
    uploadLockedTitle: "🔒 Загрузка книг доступна только зарегистрированным пользователям",
    uploadLockedDesc: "Создайте аккаунт или войдите в систему, чтобы публиковать книги по кибербезопасности, аудиолекции и тесты.",
    uploadPageTitle: "Загрузить книгу по кибербезопасности, аудио и тесты",
    uploadPageSubtitle: "Загруженная книга сохранит свой оригинальный язык и появится в Каталоге и в окне «Мои книги».",
    cyberOnlyBadge: "ПРИНИМАЮТСЯ ТОЛЬКО КНИГИ ПО КИБЕРБЕЗОПАСНОСТИ",
    reviewPageTitle: "Разбор теста и логическое обсуждение",
    reviewPageSubtitle: "Правильные буквы ответов не раскрываются — цель в глубоком понимании материала.",
    adminLoginTitle: "Панель администратора",
    adminLoginSubtitle: "Загрузка аудиофайлов (.mp3/.wav) и тестов для официальной и пользовательских книг",
    adminSaveToast: "Изменения сохранены!"
  }
};

/* ==========================================================================
   2. PERSISTENT PREFERENCES, AUTH & USER-SCOPED PROGRESS ENGINE
      (NEVER RESETS ON RELOAD OR RE-LOGIN!)
   ========================================================================== */

function getLang() {
  const saved = localStorage.getItem(STORAGE_KEYS.LANG);
  return (saved === 'ru' || saved === 'uz') ? saved : 'uz';
}

function setLang(lang) {
  if (lang !== 'uz' && lang !== 'ru') return;
  localStorage.setItem(STORAGE_KEYS.LANG, lang);
  document.documentElement.lang = lang;
  stopAudioAndTTS();
  renderAll();
}

function t(key) {
  const lang = getLang();
  return (UI_TEXT[lang] && UI_TEXT[lang][key]) || UI_TEXT.uz[key] || key;
}

// DEFAULT THEME = DARK PURPLE ('dark')!
function getTheme() {
  const saved = localStorage.getItem(STORAGE_KEYS.THEME);
  return (saved === 'light' || saved === 'dark') ? saved : 'dark';
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(STORAGE_KEYS.THEME, theme);
}

function isLiteAnim() {
  return localStorage.getItem(STORAGE_KEYS.LITE_ANIM) === 'true';
}

function setLiteAnim(flag) {
  localStorage.setItem(STORAGE_KEYS.LITE_ANIM, flag ? 'true' : 'false');
  document.body.classList.toggle('lite-animations', !!flag);
}

function isSfxEnabled() {
  const v = localStorage.getItem(STORAGE_KEYS.SFX_ENABLED);
  return v === null ? true : v === 'true';
}

function setSfxEnabled(flag) {
  localStorage.setItem(STORAGE_KEYS.SFX_ENABLED, flag ? 'true' : 'false');
}

function getDefaultAudioSpeed() {
  return parseFloat(localStorage.getItem(STORAGE_KEYS.AUDIO_SPEED) || '1') || 1.0;
}

function setDefaultAudioSpeed(val) {
  localStorage.setItem(STORAGE_KEYS.AUDIO_SPEED, String(val));
}

/* ---------- AUTHENTICATION SYSTEM (PERSISTENT REGISTER & LOGIN) ---------- */
function getUsersList() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]'); } catch { return []; }
}

function saveUsersList(list) {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(list));
}

function getCurrentUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SESSION);
    if (!raw) return null;
    const sess = JSON.parse(raw);
    const users = getUsersList();
    return users.find(u => u.id === sess.userId) || null;
  } catch {
    return null;
  }
}

function getActiveStorageProfileKey() {
  const u = getCurrentUser();
  return u ? u.id : 'guest_persistent';
}

function getAllUserDataMap() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.USER_DATA_MAP) || '{}'); } catch { return {}; }
}

function saveAllUserDataMap(map) {
  localStorage.setItem(STORAGE_KEYS.USER_DATA_MAP, JSON.stringify(map));
}

function getUserState(profileKey = getActiveStorageProfileKey()) {
  const map = getAllUserDataMap();
  if (!map[profileKey]) {
    map[profileKey] = {
      myBookIds: ['book-official-1'],
      chapterRecords: {}, // { [bookId]: { [chapterId]: { ... } } }
      attemptHistory: []  // Cumulative statistical ledger across ALL attempts!
    };
    saveAllUserDataMap(map);
  }
  const st = map[profileKey];
  if (!Array.isArray(st.myBookIds) || st.myBookIds.length === 0) st.myBookIds = ['book-official-1'];
  if (!st.chapterRecords) st.chapterRecords = {};
  if (!Array.isArray(st.attemptHistory)) st.attemptHistory = [];
  return st;
}

function saveUserState(stateObj, profileKey = getActiveStorageProfileKey()) {
  const map = getAllUserDataMap();
  map[profileKey] = stateObj;
  saveAllUserDataMap(map);
}

/**
 * Merges guest progress into a newly registered or logged-in user account
 * so progress NEVER resets when registering or logging in!
 */
function mergeGuestDataIntoUser(userId) {
  const map = getAllUserDataMap();
  const guest = map['guest_persistent'];
  const target = getUserState(userId);
  if (guest) {
    // Merge myBookIds
    guest.myBookIds.forEach(bid => {
      if (!target.myBookIds.includes(bid)) target.myBookIds.push(bid);
    });
    // Merge chapterRecords without overwriting higher scores
    Object.keys(guest.chapterRecords || {}).forEach(bid => {
      if (!target.chapterRecords[bid]) target.chapterRecords[bid] = {};
      Object.keys(guest.chapterRecords[bid]).forEach(cid => {
        if (!target.chapterRecords[bid][cid]) {
          target.chapterRecords[bid][cid] = guest.chapterRecords[bid][cid];
        }
      });
    });
    // Append unique attemptHistory entries by timestamp
    const existingTs = new Set(target.attemptHistory.map(a => a.timestamp));
    (guest.attemptHistory || []).forEach(att => {
      if (!existingTs.has(att.timestamp)) target.attemptHistory.push(att);
    });
  }
  saveUserState(target, userId);
}

function registerUser(name, username, password) {
  const users = getUsersList();
  const cleanUser = username.trim().toLowerCase();
  if (!name.trim() || !cleanUser || password.length < 4) {
    return { ok: false, msg: getLang() === 'uz' ? "Barcha maydonlarni to'ldiring (parol kamida 4 belgi)." : "Заполните все поля (пароль минимум 4 символа)." };
  }
  if (users.some(u => u.username === cleanUser)) {
    return { ok: false, msg: getLang() === 'uz' ? "Bu login band! Boshqa login tanlang." : "Этот логин уже занят!" };
  }
  const newUser = {
    id: `user_${Date.now()}`,
    name: name.trim(),
    username: cleanUser,
    password,
    createdAt: new Date().toISOString()
  };
  users.push(newUser);
  saveUsersList(users);
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify({ userId: newUser.id }));
  mergeGuestDataIntoUser(newUser.id);
  applyAuthBodyClass();
  return { ok: true, user: newUser };
}

function loginUser(username, password) {
  const users = getUsersList();
  const cleanUser = username.trim().toLowerCase();
  const found = users.find(u => u.username === cleanUser && u.password === password);
  if (!found) {
    return { ok: false, msg: getLang() === 'uz' ? "Login yoki parol noto'g'ri!" : "Неверный логин или пароль!" };
  }
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify({ userId: found.id }));
  mergeGuestDataIntoUser(found.id);
  applyAuthBodyClass();
  return { ok: true, user: found };
}

function logoutUser() {
  localStorage.removeItem(STORAGE_KEYS.SESSION);
  applyAuthBodyClass();
  renderAll();
}

function applyAuthBodyClass() {
  const loggedIn = !!getCurrentUser();
  document.body.classList.toggle('user-logged-in', loggedIn);
}

/* ---------- BOOKS LIBRARY & ORIGINAL LANGUAGE PRESERVATION ---------- */
function resolveBookText(value, book) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  const uiLang = getLang();
  if (book && book.languageMode === 'ru') return value.ru || value.uz || '';
  if (book && book.languageMode === 'uz') return value.uz || value.ru || '';
  return value[uiLang] || value.ru || value.uz || '';
}

function getEffectiveBookLang(book) {
  if (!book) return getLang();
  if (book.languageMode === 'ru') return 'ru';
  if (book.languageMode === 'uz') return 'uz';
  return getLang();
}

function isCybersecurityContent(title = '', desc = '', bodyText = '') {
  const hay = `${title} ${desc} ${bodyText}`.toLowerCase();
  const keywords = [
    'kiber', 'xavfsiz', 'axborot', 'parol', 'shifr', 'tarmoq', 'hujum', 'fishing', 'feyk',
    'media', 'raqamli', 'virus', 'himoya', 'blokcheyn', 'bulut', 'autentifikatsiya', 'maxfiy',
    'кибер', 'безопасн', 'информац', 'парол', 'шифр', 'сет', 'атак', 'фишинг', 'фейк',
    'медиа', 'цифров', 'вирус', 'защит', 'блокчейн', 'облач', 'аутентификац', 'угроз', 'данн',
    'cyber', 'security', 'phish', 'crypto', 'malware', 'osint', 'vpn', 'https', '2fa', 'mfa', 'firewall', 'zero trust', 'ddos'
  ];
  return keywords.some(kw => hay.includes(kw));
}

function getBooksLibrary() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BOOKS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  const defaults = buildDefaultBooks();
  saveBooksLibrary(defaults);
  return defaults;
}

function saveBooksLibrary(books) {
  localStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(books));
}

function getActiveBookId() {
  const params = new URLSearchParams(window.location.search);
  const bParam = params.get('book');
  const books = getBooksLibrary();
  if (bParam && books.some(b => b.id === bParam)) {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_BOOK, bParam);
    return bParam;
  }
  const saved = localStorage.getItem(STORAGE_KEYS.ACTIVE_BOOK);
  if (saved && books.some(b => b.id === saved)) return saved;
  return books[0].id;
}

function setActiveBookId(bookId) {
  localStorage.setItem(STORAGE_KEYS.ACTIVE_BOOK, bookId);
  // Automatically add opened book to My Books so switching works seamlessly!
  addBookToMyBooks(bookId);
}

function getActiveBook() {
  const books = getBooksLibrary();
  const id = getActiveBookId();
  return books.find(b => b.id === id) || books[0];
}

function getActiveChapterId(book = getActiveBook()) {
  const params = new URLSearchParams(window.location.search);
  const cParam = parseInt(params.get('topic') || params.get('chapter'), 10);
  if (!isNaN(cParam) && book.chapters.some(c => c.id === cParam)) {
    localStorage.setItem(`${STORAGE_KEYS.ACTIVE_CHAPTER}_${book.id}`, String(cParam));
    return cParam;
  }
  const saved = parseInt(localStorage.getItem(`${STORAGE_KEYS.ACTIVE_CHAPTER}_${book.id}`), 10);
  if (!isNaN(saved) && book.chapters.some(c => c.id === saved)) return saved;
  return book.chapters[0].id;
}

function setActiveChapterId(bookId, chapterId) {
  localStorage.setItem(`${STORAGE_KEYS.ACTIVE_CHAPTER}_${bookId}`, String(chapterId));
}

function addBookToMyBooks(bookId) {
  const st = getUserState();
  if (!st.myBookIds.includes(bookId)) {
    st.myBookIds.push(bookId);
    saveUserState(st);
  }
}

function removeBookFromMyBooks(bookId) {
  // Mandatory first cybersecurity book cannot be skipped or removed!
  if (bookId === MANDATORY_BOOK_ID) return;
  const st = getUserState();
  if (st.myBookIds.length <= 1) return;
  st.myBookIds = st.myBookIds.filter(id => id !== bookId);
  saveUserState(st);
}

function getBookProgress(bookId) {
  const st = getUserState();
  return (st.chapterRecords && st.chapterRecords[bookId]) || {};
}

function recordTestAttempt(bookId, chapterId, record) {
  const st = getUserState();
  if (!st.chapterRecords[bookId]) st.chapterRecords[bookId] = {};
  const prev = st.chapterRecords[bookId][chapterId];
  const totalAttempts = (prev ? prev.attempts : 0) + 1;

  // Keep best pass state so passing once never regresses unlock state, while recording latest & history
  st.chapterRecords[bookId][chapterId] = {
    ...record,
    attempts: totalAttempts,
    everPassed: (prev && prev.everPassed) || record.passed
  };

  // Append immutable statistical entry to cumulative attemptHistory!
  st.attemptHistory.push({
    bookId,
    chapterId,
    percentage: record.percentage,
    correctCount: record.correctCount,
    totalQuestions: record.totalQuestions,
    passed: record.passed,
    timestamp: record.timestamp || new Date().toISOString()
  });

  saveUserState(st);
}

/* ==========================================================================
   3. GRADING (>= 70% PASS) & TRUE CUMULATIVE "AVERAGE STATISTICAL KNOWLEDGE"
   ========================================================================== */
function evaluateGrade(percentage, isViolation = false) {
  const lang = getLang();
  if (isViolation) {
    return {
      percentage: 0, points: 0.0, pointsFormatted: "0.0", passed: false, isExact70: false,
      uzGrade: "2", badgeClass: "grade-2",
      label: lang === 'uz' ? '0% (0.0/10) — Qoidabuzarlik (O\'tmadi)' : '0% (0.0/10) — Нарушение (Не сдано)'
    };
  }
  const pct = Math.max(0, Math.min(100, Math.round(Number(percentage))));
  const points = Number((pct / 10).toFixed(1));
  const pointsFormatted = points.toFixed(1);
  const passed = pct >= 70; // STRICT RULE: <70% Fail, >=70% (incl. 70%) Pass!
  const isExact70 = pct === 70;

  let uzGrade = "2", badgeClass = "grade-2", label = "";
  if (pct >= 86) {
    uzGrade = "5"; badgeClass = "grade-5";
    label = lang === 'uz' ? `${pct}% (${pointsFormatted}/10) — A'lo "5" (O'tdi)` : `${pct}% (${pointsFormatted}/10) — Отлично "5" (Сдано)`;
  } else if (pct >= 71) {
    uzGrade = "4"; badgeClass = "grade-4";
    label = lang === 'uz' ? `${pct}% (${pointsFormatted}/10) — Yaxshi "4" (O'tdi)` : `${pct}% (${pointsFormatted}/10) — Хорошо "4" (Сдано)`;
  } else if (pct === 70) {
    uzGrade = "4-"; badgeClass = "grade-pass70";
    label = lang === 'uz' ? `70% (7.0/10) — Aynan 70% O'TDI!` : `70% (7.0/10) — Ровно 70% ПРОШЁЛ!`;
  } else if (pct >= 50) {
    uzGrade = "3"; badgeClass = "grade-3";
    label = lang === 'uz' ? `${pct}% (${pointsFormatted}/10) — < 70% (O'tmadi)` : `${pct}% (${pointsFormatted}/10) — < 70% (Не сдано)`;
  } else {
    uzGrade = "2"; badgeClass = "grade-2";
    label = lang === 'uz' ? `${pct}% (${pointsFormatted}/10) — Qoniqarsiz (O'tmadi)` : `${pct}% (${pointsFormatted}/10) — Неуд. (Не сдано)`;
  }
  return { percentage: pct, points, pointsFormatted, passed, isExact70, uzGrade, badgeClass, label };
}

/**
 * Computes TRUE CUMULATIVE "Average Statistical Knowledge" across ALL persistent attempts
 * (optionally filtered by bookId, or global across all books if bookId === null).
 */
function computeStatisticalKnowledge(bookId = null) {
  const st = getUserState();
  const history = bookId
    ? st.attemptHistory.filter(a => a.bookId === bookId)
    : st.attemptHistory;

  const totalAttempts = history.length;
  if (totalAttempts === 0) {
    return {
      avgPct: 0,
      avgPointsFormatted: "0.0",
      totalAttempts: 0,
      totalCorrect: 0,
      totalQuestions: 0,
      avgEval: evaluateGrade(0)
    };
  }

  let sumPct = 0;
  let totalCorrect = 0;
  let totalQuestions = 0;
  history.forEach(a => {
    sumPct += Number(a.percentage || 0);
    totalCorrect += Number(a.correctCount || 0);
    totalQuestions += Number(a.totalQuestions || 0);
  });

  // Cumulative statistical mean across all attempts
  const avgPct = Math.round(sumPct / totalAttempts);
  return {
    avgPct,
    avgPointsFormatted: (avgPct / 10).toFixed(1),
    totalAttempts,
    totalCorrect,
    totalQuestions,
    avgEval: evaluateGrade(avgPct)
  };
}

function compileBookOverview(book) {
  const prog = getBookProgress(book.id);
  const totalChapters = book.chapters.length;
  let completed = 0, passedCount = 0, totalMistakes = 0;

  book.chapters.forEach(ch => {
    const rec = prog[ch.id];
    if (rec && rec.attempts > 0) {
      totalMistakes += Number(rec.mistakes || 0);
      if (rec.passed || rec.everPassed) { passedCount++; completed++; }
      else if (rec.attempts >= 2) completed++;
    }
  });

  const bookStat = computeStatisticalKnowledge(book.id);
  const globalStat = computeStatisticalKnowledge(null);

  return {
    totalChapters,
    completed,
    passedCount,
    totalMistakes,
    isFinished: completed === totalChapters && totalChapters > 0,
    bookStat,
    globalStat
  };
}

function isChapterUnlocked(book, chapterIndex) {
  if (chapterIndex === 0) return true;
  const prog = getBookProgress(book.id);
  const prev = book.chapters[chapterIndex - 1];
  if (!prev) return true;
  const rec = prog[prev.id];
  if (!rec) return false;
  return rec.passed === true || rec.everPassed === true || rec.attempts >= 2;
}

function canProceedNextChapter(book, chapterId) {
  const rec = getBookProgress(book.id)[chapterId];
  if (!rec) return false;
  return rec.passed === true || rec.everPassed === true || rec.attempts >= 2;
}

/* ==========================================================================
   4. LIGHTWEIGHT WEB AUDIO API SFX ENGINE (ZERO EXTERNAL FILES, LOW CPU)
   ========================================================================== */
let audioCtx = null;
function playSfxTone(freq = 520, duration = 0.06, type = 'sine', vol = 0.05) {
  if (!isSfxEnabled()) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch {}
}

/* ==========================================================================
   5. CONSOLIDATED SETTINGS MODAL (WITH HIDDEN ADMIN PANEL AT BOTTOM)
      + REGISTRATION / LOGIN AUTH MODAL
   ========================================================================== */
function ensureModalsInjected() {
  if (!document.getElementById('settingsModalOverlay')) {
    const sDiv = document.createElement('div');
    sDiv.id = 'settingsModalOverlay';
    sDiv.className = 'modal-overlay';
    sDiv.innerHTML = `
      <div class="modal-card">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.85rem;">
          <h2 style="font-size:1.25rem;font-weight:900;" data-i18n="settingsModalTitle">${t('settingsModalTitle')}</h2>
          <button type="button" class="icon-ctrl-btn" id="closeSettingsX">✕</button>
        </div>

        <div class="settings-row">
          <div>
            <div style="font-weight:800;font-size:0.9rem;" data-i18n="settingsThemeLabel">${t('settingsThemeLabel')}</div>
            <div style="font-size:0.75rem;color:var(--text-muted);">#120822 Dark Purple / Light Mode</div>
          </div>
          <div class="lang-switcher">
            <button type="button" class="lang-btn" id="themeDarkBtn">🌙 Dark</button>
            <button type="button" class="lang-btn" id="themeLightBtn">☀️ Light</button>
          </div>
        </div>

        <div class="settings-row">
          <div>
            <div style="font-weight:800;font-size:0.9rem;" data-i18n="settingsLangLabel">${t('settingsLangLabel')}</div>
            <div style="font-size:0.75rem;color:var(--text-muted);" data-i18n="settingsLangHint">${t('settingsLangHint')}</div>
          </div>
          <div class="lang-switcher">
            <button type="button" class="lang-btn" data-lang="uz">UZ</button>
            <button type="button" class="lang-btn" data-lang="ru">RU</button>
          </div>
        </div>

        <div class="settings-row">
          <div style="font-weight:800;font-size:0.9rem;" data-i18n="settingsSpeedLabel">${t('settingsSpeedLabel')}</div>
          <select id="settingsSpeedSelect" class="tts-speed-select">
            <option value="0.85">0.85x</option>
            <option value="1">1.0x</option>
            <option value="1.2">1.2x</option>
            <option value="1.4">1.4x</option>
          </select>
        </div>

        <div class="settings-row">
          <div style="font-weight:800;font-size:0.9rem;" data-i18n="settingsSfxLabel">${t('settingsSfxLabel')}</div>
          <div class="lang-switcher">
            <button type="button" class="lang-btn" id="sfxOnBtn">🔊 ON</button>
            <button type="button" class="lang-btn" id="sfxOffBtn">🔇 OFF</button>
          </div>
        </div>

        <div class="settings-row">
          <div>
            <div style="font-weight:800;font-size:0.9rem;" data-i18n="settingsAnimLabel">${t('settingsAnimLabel')}</div>
            <div style="font-size:0.75rem;color:var(--text-muted);">60fps GPU / Weak-Device Lite</div>
          </div>
          <div class="lang-switcher">
            <button type="button" class="lang-btn" id="animModeFullBtn" data-i18n="settingsAnimFull">${t('settingsAnimFull')}</button>
            <button type="button" class="lang-btn" id="animModeLiteBtn" data-i18n="settingsAnimLite">${t('settingsAnimLite')}</button>
          </div>
        </div>

        <div style="margin-top:1.15rem;text-align:right;">
          <button type="button" class="btn btn-primary" id="settingsSaveCloseBtn" data-i18n="settingsCloseBtn">${t('settingsCloseBtn')}</button>
        </div>

        <!-- DISCREET HIDDEN ADMIN PANEL ENTRY AT THE VERY BOTTOM OF SETTINGS -->
        <div class="settings-hidden-admin-footer">
          <span data-i18n="hiddenAdminFooterNote">${t('hiddenAdminFooterNote')}</span>
          <a href="admin.html" class="hidden-admin-link" data-i18n="hiddenAdminLinkText">${t('hiddenAdminLinkText')}</a>
        </div>
      </div>
    `;
    document.body.appendChild(sDiv);

    const closeS = () => sDiv.classList.remove('active');
    sDiv.addEventListener('click', e => { if (e.target === sDiv) closeS(); });
    document.getElementById('closeSettingsX').onclick = closeS;
    document.getElementById('settingsSaveCloseBtn').onclick = closeS;

    document.getElementById('themeDarkBtn').onclick = () => { applyTheme('dark'); syncSettingsModalUI(); };
    document.getElementById('themeLightBtn').onclick = () => { applyTheme('light'); syncSettingsModalUI(); };
    sDiv.querySelectorAll('.lang-btn[data-lang]').forEach(btn => {
      btn.onclick = () => { setLang(btn.getAttribute('data-lang')); syncSettingsModalUI(); };
    });
    document.getElementById('settingsSpeedSelect').onchange = (e) => {
      setDefaultAudioSpeed(e.target.value);
      const sp = document.getElementById('ttsSpeedSelect');
      if (sp) sp.value = e.target.value;
    };
    document.getElementById('sfxOnBtn').onclick = () => { setSfxEnabled(true); playSfxTone(660, 0.08); syncSettingsModalUI(); };
    document.getElementById('sfxOffBtn').onclick = () => { setSfxEnabled(false); syncSettingsModalUI(); };
    document.getElementById('animModeFullBtn').onclick = () => { setLiteAnim(false); syncSettingsModalUI(); };
    document.getElementById('animModeLiteBtn').onclick = () => { setLiteAnim(true); syncSettingsModalUI(); };
  }

  if (!document.getElementById('authModalOverlay')) {
    const aDiv = document.createElement('div');
    aDiv.id = 'authModalOverlay';
    aDiv.className = 'modal-overlay';
    aDiv.innerHTML = `
      <div class="modal-card">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.8rem;">
          <h2 style="font-size:1.2rem;font-weight:900;" data-i18n="authTitle">${t('authTitle')}</h2>
          <button type="button" class="icon-ctrl-btn" id="closeAuthX">✕</button>
        </div>
        <p style="font-size:0.82rem;color:var(--text-muted);margin-bottom:1rem;" data-i18n="authGuestNote">${t('authGuestNote')}</p>

        <div class="auth-tabs">
          <button type="button" class="auth-tab-btn active" id="authTabLogin" data-i18n="authTabLogin">${t('authTabLogin')}</button>
          <button type="button" class="auth-tab-btn" id="authTabRegister" data-i18n="authTabRegister">${t('authTabRegister')}</button>
        </div>

        <form id="authModalForm">
          <div class="form-group" id="authNameGroup" style="display:none;">
            <label class="form-label">Ism / Имя *</label>
            <input type="text" id="authNameInput" class="form-control" placeholder="Alex / Aziza">
          </div>
          <div class="form-group">
            <label class="form-label">Login / Email *</label>
            <input type="text" id="authUserInput" class="form-control" placeholder="username" required>
          </div>
          <div class="form-group">
            <label class="form-label">Parol / Пароль *</label>
            <input type="password" id="authPassInput" class="form-control" placeholder="••••••" required>
          </div>
          <p id="authErrorMsg" style="color:var(--danger);font-size:0.82rem;font-weight:700;display:none;margin-bottom:0.75rem;"></p>
          <button type="submit" class="btn btn-primary" style="width:100%;" id="authSubmitBtn">🔐 Kirish / Войти</button>
        </form>
      </div>
    `;
    document.body.appendChild(aDiv);

    let authMode = 'login';
    const setMode = (m) => {
      authMode = m;
      document.getElementById('authTabLogin').classList.toggle('active', m === 'login');
      document.getElementById('authTabRegister').classList.toggle('active', m === 'register');
      document.getElementById('authNameGroup').style.display = m === 'register' ? 'flex' : 'none';
      document.getElementById('authSubmitBtn').textContent = m === 'register'
        ? (getLang() === 'uz' ? "✨ Ro'yxatdan o'tish va Kirish" : "✨ Зарегистрироваться и Войти")
        : (getLang() === 'uz' ? "🔐 Tizimga kirish" : "🔐 Войти в аккаунт");
      document.getElementById('authErrorMsg').style.display = 'none';
    };

    const closeA = () => aDiv.classList.remove('active');
    aDiv.addEventListener('click', e => { if (e.target === aDiv) closeA(); });
    document.getElementById('closeAuthX').onclick = closeA;
    document.getElementById('authTabLogin').onclick = () => setMode('login');
    document.getElementById('authTabRegister').onclick = () => setMode('register');

    document.getElementById('authModalForm').onsubmit = (e) => {
      e.preventDefault();
      const name = document.getElementById('authNameInput').value;
      const uname = document.getElementById('authUserInput').value;
      const pass = document.getElementById('authPassInput').value;
      const res = authMode === 'register' ? registerUser(name, uname, pass) : loginUser(uname, pass);
      if (!res.ok) {
        const err = document.getElementById('authErrorMsg');
        err.textContent = res.msg;
        err.style.display = 'block';
        return;
      }
      playSfxTone(780, 0.12, 'triangle', 0.06);
      closeA();
      renderAll();
    };
  }

  if (!document.getElementById('challengeModalOverlay')) {
    const cDiv = document.createElement('div');
    cDiv.id = 'challengeModalOverlay';
    cDiv.className = 'modal-overlay';
    cDiv.innerHTML = `
      <div class="modal-card">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.75rem;">
          <h2 style="font-size:1.2rem;font-weight:900;" id="challengeModalTitleText">${t('challengeModalTitle')}</h2>
          <button type="button" class="icon-ctrl-btn" id="closeChallengeX">✕</button>
        </div>
        <p style="font-size:0.86rem;color:var(--text-muted);margin-bottom:1rem;" id="challengeModalDescText">${t('challengeModalDesc')}</p>

        <div class="pvp-challenge-banner" id="challengeBookPreviewBox" style="margin-bottom:1rem;"></div>

        <div class="form-group">
          <label class="form-label" for="challengePlayerNameInput" id="challengeNameLabel">${t('challengeYourNameLabel')}</label>
          <input type="text" id="challengePlayerNameInput" class="form-control" maxlength="32" placeholder="Alex">
        </div>

        <div class="form-group">
          <label class="form-label" for="challengeShareUrlInput">URL</label>
          <input type="text" id="challengeShareUrlInput" class="form-control" readonly style="font-family:var(--font-mono);font-size:0.78rem;">
        </div>

        <div id="challengeCopyStatus" style="display:none;font-size:0.84rem;font-weight:800;color:var(--success);margin-bottom:0.75rem;"></div>

        <div class="action-btn-group" style="justify-content:flex-end;">
          <a href="#" id="challengeLaunchLinkBtn" class="btn btn-secondary">${t('challengeOpenLinkBtn')}</a>
          <button type="button" class="btn btn-challenge" id="challengeCopyUrlBtn">${t('challengeCopyBtn')}</button>
        </div>
      </div>
    `;
    document.body.appendChild(cDiv);
    const closeC = () => cDiv.classList.remove('active');
    cDiv.addEventListener('click', e => { if (e.target === cDiv) closeC(); });
    document.getElementById('closeChallengeX').onclick = closeC;
  }
}

function buildChallengeInviteUrl(bookId, challengerName, targetScorePct) {
  const safeName = (challengerName || '').trim() || (getLang() === 'uz' ? "O'yinchi" : "Игрок");
  const safeScore = Math.max(0, Math.min(100, Math.round(Number(targetScorePct) || 70)));
  const url = new URL('test.html', window.location.href);
  url.searchParams.set('book', bookId);
  url.searchParams.set('challenge', '1');
  url.searchParams.set('challenger', safeName);
  url.searchParams.set('targetScore', String(safeScore));
  return url.toString();
}

function copyTextCrossBrowser(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).catch(() => fallbackCopyTextarea(text));
  }
  return Promise.resolve(fallbackCopyTextarea(text));
}

function fallbackCopyTextarea(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); } catch {}
  ta.remove();
}

function openChallengeModal(book, targetScorePct) {
  ensureModalsInjected();
  const overlay = document.getElementById('challengeModalOverlay');
  const user = getCurrentUser();
  const defaultName = user ? user.name : (getLang() === 'uz' ? "KiberQahramon" : "КиберГерой");
  const score = Math.max(0, Math.min(100, Math.round(Number(targetScorePct) || 70)));

  document.getElementById('challengeModalTitleText').textContent = t('challengeModalTitle');
  document.getElementById('challengeModalDescText').textContent = t('challengeModalDesc');
  document.getElementById('challengeNameLabel').textContent = t('challengeYourNameLabel');
  document.getElementById('challengeCopyUrlBtn').textContent = t('challengeCopyBtn');
  document.getElementById('challengeLaunchLinkBtn').textContent = t('challengeOpenLinkBtn');
  document.getElementById('challengeBookPreviewBox').innerHTML = `
    <span>📖 ${escapeAttr(resolveBookText(book.title, book))}</span>
    <span class="grade-badge grade-5">${score}%</span>
  `;

  const nameInput = document.getElementById('challengePlayerNameInput');
  const urlInput = document.getElementById('challengeShareUrlInput');
  const launchBtn = document.getElementById('challengeLaunchLinkBtn');
  const copyStatus = document.getElementById('challengeCopyStatus');
  copyStatus.style.display = 'none';
  nameInput.value = defaultName;

  const refreshLink = () => {
    const shareUrl = buildChallengeInviteUrl(book.id, nameInput.value, score);
    urlInput.value = shareUrl;
    launchBtn.href = shareUrl;
  };
  nameInput.oninput = refreshLink;
  refreshLink();

  document.getElementById('challengeCopyUrlBtn').onclick = () => {
    refreshLink();
    copyTextCrossBrowser(urlInput.value).then(() => {
      copyStatus.textContent = t('challengeCopiedMsg');
      copyStatus.style.display = 'block';
      playSfxTone(760, 0.1, 'triangle', 0.05);
    });
  };

  overlay.classList.add('active');
}

function syncSettingsModalUI() {
  const th = getTheme();
  const l = getLang();
  const lite = isLiteAnim();
  const sfx = isSfxEnabled();
  const spd = String(getDefaultAudioSpeed());

  const el = (id) => document.getElementById(id);
  if (el('themeDarkBtn')) el('themeDarkBtn').classList.toggle('active', th === 'dark');
  if (el('themeLightBtn')) el('themeLightBtn').classList.toggle('active', th === 'light');
  if (el('animModeFullBtn')) el('animModeFullBtn').classList.toggle('active', !lite);
  if (el('animModeLiteBtn')) el('animModeLiteBtn').classList.toggle('active', lite);
  if (el('sfxOnBtn')) el('sfxOnBtn').classList.toggle('active', sfx);
  if (el('sfxOffBtn')) el('sfxOffBtn').classList.toggle('active', !sfx);
  if (el('settingsSpeedSelect')) el('settingsSpeedSelect').value = spd;

  document.querySelectorAll('#settingsModalOverlay .lang-btn[data-lang]').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-lang') === l);
  });
}

function openSettingsModal() {
  ensureModalsInjected();
  renderSharedHeader();
  syncSettingsModalUI();
  document.getElementById('settingsModalOverlay').classList.add('active');
}

function openAuthModal(defaultTab = 'login') {
  ensureModalsInjected();
  renderSharedHeader();
  document.getElementById('authModalOverlay').classList.add('active');
  if (defaultTab === 'register') document.getElementById('authTabRegister').click();
  else document.getElementById('authTabLogin').click();
}

function renderSharedHeader() {
  applyAuthBodyClass();
  const lang = getLang();
  const user = getCurrentUser();

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (UI_TEXT[lang] && UI_TEXT[lang][key]) el.textContent = UI_TEXT[lang][key];
  });

  const authSlot = document.getElementById('headerAuthSlot');
  if (authSlot) {
    if (user) {
      authSlot.innerHTML = `
        <span class="user-chip" title="${escapeAttr(user.username)}">👤 ${escapeAttr(user.name)}</span>
        <button type="button" class="icon-ctrl-btn" id="headerLogoutBtn" style="font-size:0.78rem;">${t('authLogout')}</button>
      `;
      document.getElementById('headerLogoutBtn').onclick = logoutUser;
    } else {
      authSlot.innerHTML = `
        <button type="button" class="btn btn-primary" id="headerLoginBtn" style="padding:0.44rem 0.95rem;font-size:0.82rem;">
          👤 ${t('authBtnLogin')}
        </button>
      `;
      document.getElementById('headerLoginBtn').onclick = () => openAuthModal('register');
    }
  }
}

/* ==========================================================================
   6. AUDIO FILE (INDEXEDDB / URL) + WEB SPEECH TTS ENGINE
   ========================================================================== */
let audioEngine = { isPlaying: false, isPaused: false, htmlAudio: null, objectUrl: null, ttsTimer: null, progressPct: 0, sourceLabel: '' };

function stripHtml(html) {
  const d = document.createElement('div');
  d.innerHTML = html || '';
  return (d.textContent || d.innerText || '').replace(/\s+/g, ' ').trim();
}

function stopAudioAndTTS() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  if (audioEngine.htmlAudio) { audioEngine.htmlAudio.pause(); audioEngine.htmlAudio.currentTime = 0; audioEngine.htmlAudio = null; }
  if (audioEngine.objectUrl) { URL.revokeObjectURL(audioEngine.objectUrl); audioEngine.objectUrl = null; }
  if (audioEngine.ttsTimer) { clearInterval(audioEngine.ttsTimer); audioEngine.ttsTimer = null; }
  audioEngine.isPlaying = false; audioEngine.isPaused = false; audioEngine.progressPct = 0;
  updateAudioPlayerUI();
}

function getChapterAudioMeta(book, chapter) {
  const effLang = getEffectiveBookLang(book);
  const fileKey = typeof chapter.audioFileKey === 'object'
    ? (chapter.audioFileKey[effLang] || chapter.audioFileKey.ru || chapter.audioFileKey.uz || '')
    : (chapter.audioFileKey || '');
  const url = typeof chapter.audioUrl === 'object'
    ? (chapter.audioUrl[effLang] || chapter.audioUrl.ru || chapter.audioUrl.uz || '')
    : (chapter.audioUrl || '');
  return { fileKey, url, effLang };
}

async function playChapterAudio(book, chapter) {
  const speedEl = document.getElementById('ttsSpeedSelect');
  const rate = speedEl ? parseFloat(speedEl.value) || getDefaultAudioSpeed() : getDefaultAudioSpeed();

  if (audioEngine.htmlAudio && audioEngine.isPaused) {
    audioEngine.htmlAudio.playbackRate = rate; audioEngine.htmlAudio.play();
    audioEngine.isPlaying = true; audioEngine.isPaused = false; updateAudioPlayerUI(); return;
  }
  if ('speechSynthesis' in window && audioEngine.isPaused) {
    window.speechSynthesis.resume();
    audioEngine.isPlaying = true; audioEngine.isPaused = false; updateAudioPlayerUI(); return;
  }

  stopAudioAndTTS();
  const { fileKey, url, effLang } = getChapterAudioMeta(book, chapter);
  if (fileKey) {
    const entry = await AudioVault.getAudioEntry(fileKey);
    if (entry && entry.blob) {
      const objUrl = URL.createObjectURL(entry.blob);
      audioEngine.objectUrl = objUrl;
      audioEngine.sourceLabel = `🎵 ${entry.name}`;
      return playHtmlAudioUrl(objUrl, rate, () => fallbackToTTS(book, chapter, effLang, rate));
    }
  }
  if (url && url.trim()) {
    audioEngine.sourceLabel = `🎵 Audio URL`;
    return playHtmlAudioUrl(url.trim(), rate, () => fallbackToTTS(book, chapter, effLang, rate));
  }
  fallbackToTTS(book, chapter, effLang, rate);
}

function playHtmlAudioUrl(src, rate, onFail) {
  const audio = new Audio(src);
  audio.playbackRate = rate;
  audioEngine.htmlAudio = audio;
  audioEngine.isPlaying = true;
  audio.addEventListener('timeupdate', () => {
    if (audio.duration) { audioEngine.progressPct = Math.min(100, Math.round((audio.currentTime / audio.duration) * 100)); updateAudioPlayerUI(); }
  });
  audio.addEventListener('ended', stopAudioAndTTS);
  audio.addEventListener('error', () => { stopAudioAndTTS(); if (onFail) onFail(); });
  audio.play().catch(() => { stopAudioAndTTS(); if (onFail) onFail(); });
  updateAudioPlayerUI();
}

function fallbackToTTS(book, chapter, effLang, rate) {
  if (!('speechSynthesis' in window)) return;
  const locale = effLang === 'ru' ? 'ru-RU' : 'uz-UZ';
  audioEngine.sourceLabel = `TTS (${locale})`;
  const text = `${chapter.section}. ${resolveBookText(chapter.title, book)}. ${stripHtml(resolveBookText(chapter.summary, book))}`;
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang = locale; utt.rate = rate;
  const voices = window.speechSynthesis.getVoices();
  const match = voices.find(v => v.lang.toLowerCase() === locale.toLowerCase()) || voices.find(v => v.lang.toLowerCase().startsWith(effLang));
  if (match) utt.voice = match;
  const estSec = Math.max(8, Math.round((text.length / 14) / rate));
  let elapsed = 0;
  utt.onstart = () => { audioEngine.isPlaying = true; audioEngine.isPaused = false; updateAudioPlayerUI(); };
  utt.onend = () => { audioEngine.progressPct = 100; updateAudioPlayerUI(); setTimeout(stopAudioAndTTS, 350); };
  utt.onerror = stopAudioAndTTS;
  audioEngine.isPlaying = true;
  window.speechSynthesis.speak(utt);
  audioEngine.ttsTimer = setInterval(() => {
    if (audioEngine.isPlaying && !audioEngine.isPaused) {
      elapsed += 0.5;
      audioEngine.progressPct = Math.min(96, Math.round((elapsed / estSec) * 100));
      updateAudioPlayerUI();
    }
  }, 500);
  updateAudioPlayerUI();
}

function pauseChapterAudio() {
  if (audioEngine.htmlAudio && audioEngine.isPlaying) { audioEngine.htmlAudio.pause(); audioEngine.isPlaying = false; audioEngine.isPaused = true; }
  else if ('speechSynthesis' in window && audioEngine.isPlaying) { window.speechSynthesis.pause(); audioEngine.isPlaying = false; audioEngine.isPaused = true; }
  updateAudioPlayerUI();
}

function updateAudioPlayerUI() {
  const eq = document.getElementById('ttsEqBox');
  const st = document.getElementById('ttsStatusText');
  const bar = document.getElementById('ttsProgressBar');
  const pBtn = document.getElementById('ttsPlayBtn');
  const paBtn = document.getElementById('ttsPauseBtn');
  const sBtn = document.getElementById('ttsStopBtn');
  if (eq) eq.classList.toggle('speaking', audioEngine.isPlaying);
  if (st) {
    if (audioEngine.isPlaying) st.textContent = `${t('audioPlaying')} ${audioEngine.sourceLabel}`;
    else if (audioEngine.isPaused) st.textContent = `${t('audioPaused')} ${audioEngine.sourceLabel}`;
    else st.textContent = audioEngine.sourceLabel ? `${t('audioReady')} • ${audioEngine.sourceLabel}` : t('audioReady');
  }
  if (bar) bar.style.width = `${audioEngine.progressPct}%`;
  if (pBtn) pBtn.disabled = audioEngine.isPlaying;
  if (paBtn) paBtn.disabled = !audioEngine.isPlaying;
  if (sBtn) sBtn.disabled = !audioEngine.isPlaying && !audioEngine.isPaused;
}

/* ==========================================================================
   7. PAGE CONTROLLER: INDEX.HTML (CATALOG & COURSE READER)
   ========================================================================== */
async function renderIndexPage() {
  const listEl = document.getElementById('topicListContainer');
  if (!listEl) return;

  const books = getBooksLibrary();
  const activeBook = getActiveBook();
  const userSt = getUserState();
  const bookProg = getBookProgress(activeBook.id);
  const overview = compileBookOverview(activeBook);
  const activeChapterId = getActiveChapterId(activeBook);

  // 0) LEFT SIDEBAR: Render ONLY "In-Progress" Books (exclude completed books!)
  //    Main/First Cybersecurity Book is pinned at the top as MANDATORY!
  const inProgListEl = document.getElementById('sidebarInProgressBooks');
  const inProgCountEl = document.getElementById('sidebarInProgressCount');
  if (inProgListEl) {
    // Ensure Mandatory Book is always present on the user's shelf
    if (!userSt.myBookIds.includes(MANDATORY_BOOK_ID)) {
      userSt.myBookIds.unshift(MANDATORY_BOOK_ID);
      saveUserState(userSt);
    }

    const userShelfBooks = books
      .filter(b => userSt.myBookIds.includes(b.id))
      // Keep Mandatory Book pinned first
      .sort((a, b) => (a.id === MANDATORY_BOOK_ID ? -1 : b.id === MANDATORY_BOOK_ID ? 1 : 0));

    // Only show books currently in-progress (NOT completed!)
    const inProgressBooks = userShelfBooks.filter(b => !compileBookOverview(b).isFinished);

    if (inProgCountEl) inProgCountEl.textContent = String(inProgressBooks.length);
    inProgListEl.innerHTML = '';

    if (inProgressBooks.length === 0) {
      inProgListEl.innerHTML = `<div style="font-size:0.78rem;color:var(--success);font-weight:700;padding:0.35rem 0;">${t('allInProgressDone')}</div>`;
    } else {
      inProgressBooks.forEach(bk => {
        const ov = compileBookOverview(bk);
        const pct = ov.totalChapters > 0 ? Math.round((ov.completed / ov.totalChapters) * 100) : 0;
        const isMandatory = bk.id === MANDATORY_BOOK_ID;
        const isCurrent = bk.id === activeBook.id;
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = `inprogress-book-pill ${isCurrent ? 'active' : ''} ${isMandatory ? 'is-mandatory' : ''}`;
        pill.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:0.35rem;">
            ${isMandatory ? `<span class="mandatory-tag">${t('mandatoryBadge')}</span>` : `<span style="font-size:0.68rem;font-weight:800;color:var(--accent-bright);font-family:var(--font-mono);">${bk.languageMode.toUpperCase()}</span>`}
            <span style="font-size:0.7rem;font-family:var(--font-mono);font-weight:800;color:var(--text-muted);">${ov.completed}/${ov.totalChapters} (${pct}%)</span>
          </div>
          <div class="inprogress-book-title">${resolveBookText(bk.title, bk)}</div>
          <div class="inprogress-mini-track"><div class="inprogress-mini-fill" style="width:${pct}%;"></div></div>
        `;
        pill.onclick = () => {
          stopAudioAndTTS();
          setActiveBookId(bk.id);
          renderIndexPage();
        };
        inProgListEl.appendChild(pill);
      });
    }
  }

  // Render Catalog Shelf
  const shelfEl = document.getElementById('booksLibraryGrid');
  if (shelfEl) {
    shelfEl.innerHTML = '';
    books.forEach((bk, idx) => {
      const bStat = computeStatisticalKnowledge(bk.id);
      const isCur = bk.id === activeBook.id;
      const isMandatory = bk.id === MANDATORY_BOOK_ID;
      const inShelf = userSt.myBookIds.includes(bk.id);
      const langBadge = bk.languageMode === 'bilingual' ? 'UZ / RU' : bk.languageMode.toUpperCase();
      const totalQs = bk.chapters.reduce((s, c) => s + (c.questions ? c.questions.length : 0), 0);

      const card = document.createElement('div');
      card.className = `book-card ${isCur ? 'active' : ''}`;
      card.style.animationDelay = `${idx * 0.06}s`;
      card.innerHTML = `
        <div class="book-cover-strip" style="background:${bk.coverGradient || 'linear-gradient(135deg,#7c3aed,#a855f7)'}">
          <span class="book-pill">${isMandatory ? t('mandatoryBadge') : `🛡️ ${bk.coverBadge || 'CYBER'}`}</span>
          <span class="book-pill">${langBadge}</span>
        </div>
        <div class="book-body">
          <div class="book-title">${resolveBookText(bk.title, bk)}</div>
          <div class="book-desc">${resolveBookText(bk.description, bk)}</div>
          <div class="book-card-actions">
            <span style="font-size:0.75rem;color:var(--text-muted);font-weight:700;">📚 ${bk.chapters.length} ch • 📝 ${totalQs} Q • ${bStat.avgPct}%</span>
            <div style="display:flex;gap:0.4rem;">
              <button type="button" class="btn btn-secondary btn-add-shelf" style="padding:0.3rem 0.6rem;font-size:0.75rem;">
                ${inShelf ? t('inMyBooks') : t('addToMyBooks')}
              </button>
              <button type="button" class="btn btn-primary btn-open-book" style="padding:0.3rem 0.7rem;font-size:0.75rem;">
                ${t('openReaderBtn')}
              </button>
            </div>
          </div>
        </div>
      `;
      card.querySelector('.btn-add-shelf').onclick = (e) => {
        e.stopPropagation();
        addBookToMyBooks(bk.id);
        renderIndexPage();
      };
      card.querySelector('.btn-open-book').onclick = () => {
        stopAudioAndTTS();
        setActiveBookId(bk.id);
        renderIndexPage();
      };
      shelfEl.appendChild(card);
    });
  }

  // Sidebar Chapters
  const pctDone = overview.totalChapters > 0 ? Math.round((overview.completed / overview.totalChapters) * 100) : 0;
  document.getElementById('sidebarProgressBar').style.width = `${pctDone}%`;
  document.getElementById('sidebarCompletedCount').textContent = `${t('completedCount')} ${overview.completed} / ${overview.totalChapters}`;
  document.getElementById('sidebarTotalMistakes').textContent = `${t('totalMistakesLabel')} ${overview.totalMistakes}`;

  listEl.innerHTML = '';
  let currentIdx = 0;
  activeBook.chapters.forEach((ch, idx) => {
    const unlocked = isChapterUnlocked(activeBook, idx);
    const rec = bookProg[ch.id];
    const isCur = ch.id === activeChapterId;
    if (isCur) currentIdx = idx;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `topic-item ${isCur ? 'active' : ''} ${!unlocked ? 'locked' : ''}`;
    let badgeHtml = `<span class="grade-badge grade-none">—%</span>`;
    let metaHtml = `<span>${ch.questions.length} Q • ${t('statusNotStarted')}</span>`;

    if (rec && rec.attempts > 0) {
      const ev = evaluateGrade(rec.percentage, rec.lastViolation);
      badgeHtml = `<span class="grade-badge ${ev.badgeClass}">${ev.percentage}% (${ev.pointsFormatted}/10)</span>`;
      metaHtml = `<span>${rec.attempts} ${t('attemptsWord')}</span> <span class="mistake-pill">✕ ${rec.mistakes}</span>`;
    } else if (!unlocked) {
      badgeHtml = `<span class="grade-badge grade-none">🔒</span>`;
    }

    btn.innerHTML = `
      <div class="topic-item-top"><span class="topic-section-tag">${ch.section}</span>${badgeHtml}</div>
      <div class="topic-item-title">${resolveBookText(ch.title, activeBook)}</div>
      <div class="topic-item-meta">${metaHtml}</div>
    `;
    btn.onclick = () => {
      if (!unlocked) {
        alert(t('lockedChapterMsg'));
        return;
      }
      stopAudioAndTTS(); setActiveChapterId(activeBook.id, ch.id); renderIndexPage();
    };
    listEl.appendChild(btn);
  });

  let curCh = activeBook.chapters[currentIdx] || activeBook.chapters[0];
  if (!isChapterUnlocked(activeBook, currentIdx)) {
    currentIdx = 0; curCh = activeBook.chapters[0]; setActiveChapterId(activeBook.id, curCh.id);
  }

  // Reader Panel
  const langLockHtml = activeBook.languageMode !== 'bilingual'
    ? `<span class="lang-lock-pill">🌐 Original: ${activeBook.languageMode.toUpperCase()}</span>`
    : `<span class="lang-lock-pill">🌐 UZ / RU</span>`;

  document.getElementById('readerSectionTag').textContent = `${resolveBookText(activeBook.title, activeBook)} — ${curCh.section}`;
  document.getElementById('readerTopicTitle').textContent = resolveBookText(curCh.title, activeBook);
  const bodyEl = document.getElementById('readerSummaryBody');
  bodyEl.innerHTML = resolveBookText(curCh.summary, activeBook);

  const curRec = bookProg[curCh.id];
  const gSpot = document.getElementById('readerTopicGradeSpot');
  if (curRec && curRec.attempts > 0) {
    const ev = evaluateGrade(curRec.percentage, curRec.lastViolation);
    gSpot.innerHTML = `${langLockHtml} <span class="grade-badge ${ev.badgeClass}">${ev.label}</span>`;
  } else {
    gSpot.innerHTML = `${langLockHtml} <span class="grade-badge grade-none">${t('statusNotStarted')}</span>`;
  }

  // Audio meta
  const spEl = document.getElementById('ttsSpeedSelect');
  if (spEl) spEl.value = String(getDefaultAudioSpeed());
  const { fileKey, url, effLang } = getChapterAudioMeta(activeBook, curCh);
  let audioLabel = `TTS (${effLang === 'ru' ? 'ru-RU' : 'uz-UZ'})`;
  if (fileKey) { const en = await AudioVault.getAudioEntry(fileKey); if (en) audioLabel = `🎵 ${en.name}`; }
  else if (url) audioLabel = `🎵 Audio URL`;
  audioEngine.sourceLabel = audioLabel;
  updateAudioPlayerUI();

  document.getElementById('ttsPlayBtn').onclick = () => playChapterAudio(activeBook, curCh);
  document.getElementById('ttsPauseBtn').onclick = pauseChapterAudio;
  document.getElementById('ttsStopBtn').onclick = stopAudioAndTTS;

  // Action Buttons
  const actionSpot = document.getElementById('readerActionButtons');
  actionSpot.innerHTML = '';
  const totalChQ = (curCh.questions || []).length;
  const savedLimit = localStorage.getItem(STORAGE_KEYS.QUIZ_LIMIT) || '10';
  if (totalChQ > 10) {
    const limitSel = document.createElement('select');
    limitSel.className = 'tts-speed-select';
    limitSel.innerHTML = `<option value="10" ${savedLimit === '10' ? 'selected' : ''}>10 Q (7/10 = 70%)</option><option value="all" ${savedLimit === 'all' ? 'selected' : ''}>All (${totalChQ} Q)</option>`;
    limitSel.onchange = () => localStorage.setItem(STORAGE_KEYS.QUIZ_LIMIT, limitSel.value);
    actionSpot.appendChild(limitSel);
  }

  const testBtn = document.createElement('a');
  testBtn.href = `test.html?book=${encodeURIComponent(activeBook.id)}&chapter=${curCh.id}`;
  if (!curRec || curRec.attempts === 0) { testBtn.className = 'btn btn-primary'; testBtn.textContent = `🎯 ${t('startTestBtn')}`; }
  else if (!curRec.passed && !curRec.everPassed && curRec.attempts === 1) { testBtn.className = 'btn btn-danger'; testBtn.textContent = `⚠️ ${t('retakeMandatoryBtn')}`; }
  else { testBtn.className = 'btn btn-secondary'; testBtn.textContent = `🔄 ${t('retakeOptionalBtn')}`; }
  actionSpot.appendChild(testBtn);

  if (curRec && curRec.attempts > 0) {
    const revBtn = document.createElement('a');
    revBtn.href = `review.html?book=${encodeURIComponent(activeBook.id)}&chapter=${curCh.id}`;
    revBtn.className = 'btn btn-secondary';
    revBtn.textContent = `💡 ${t('reviewBtn')}`;
    actionSpot.appendChild(revBtn);
  }

  if (currentIdx < activeBook.chapters.length - 1) {
    const canNext = canProceedNextChapter(activeBook, curCh.id);
    const nextCh = activeBook.chapters[currentIdx + 1];
    const nBtn = document.createElement('button');
    nBtn.type = 'button';
    nBtn.className = canNext ? 'btn btn-success' : 'btn btn-secondary';
    nBtn.disabled = !canNext;
    nBtn.textContent = canNext ? `➡️ ${t('nextChapterBtn')} (${nextCh.section})` : `🔒 ${t('nextChapterLockedBtn')}`;
    nBtn.onclick = () => { if (canNext) { stopAudioAndTTS(); setActiveChapterId(activeBook.id, nextCh.id); renderIndexPage(); } };
    actionSpot.appendChild(nBtn);
  }

  // Render Statistical Knowledge Report
  renderStatisticalReport(activeBook, bookProg, overview);
  observeScrollReveals();
}

function renderStatisticalReport(book, prog, overview) {
  const { bookStat, totalChapters, passedCount } = overview;
  document.getElementById('reportFinalPct').textContent = `${bookStat.avgPct}%`;
  document.getElementById('reportFinalPts').innerHTML = `<span class="grade-badge ${bookStat.avgEval.badgeClass}">${bookStat.avgPointsFormatted} / 10</span>`;
  document.getElementById('reportTotalAttempts').textContent = String(bookStat.totalAttempts);
  document.getElementById('reportPassedCount').textContent = `${passedCount} / ${totalChapters}`;

  const tbody = document.getElementById('reportTableBody');
  if (!tbody) return;
  tbody.innerHTML = '';
  book.chapters.forEach((ch, idx) => {
    const rec = prog[ch.id];
    const unlocked = isChapterUnlocked(book, idx);
    const tr = document.createElement('tr');
    let scoreBadge = `<span class="grade-badge grade-none">—/10</span>`, pctText = '—', attText = '0', errText = '0', stText = t('statusNotStarted');
    if (rec && rec.attempts > 0) {
      const ev = evaluateGrade(rec.percentage, rec.lastViolation);
      scoreBadge = `<span class="grade-badge ${ev.badgeClass}">${ev.pointsFormatted}/10</span>`;
      pctText = `<strong>${ev.percentage}%</strong>`;
      attText = String(rec.attempts);
      errText = `<span class="mistake-pill">${rec.mistakes}</span>`;
      if (rec.passed || rec.everPassed) stText = `<strong style="color:var(--success)">✓ ${t('statusPassed')}</strong>`;
      else if (rec.attempts >= 2) stText = `<span style="color:var(--warning)">${t('statusUnlockedAttempt2')}</span>`;
      else stText = `<span style="color:var(--danger)">${t('statusFailedAttempt1')}</span>`;
    }
    tr.innerHTML = `
      <td><strong>${ch.section}</strong> ${resolveBookText(ch.title, book)}</td>
      <td>${scoreBadge}</td><td>${pctText}</td><td>${attText}</td><td>${errText}</td><td>${stText}</td>
      <td>${unlocked ? `<a href="test.html?book=${encodeURIComponent(book.id)}&chapter=${ch.id}" class="btn btn-secondary" style="padding:0.25rem 0.6rem;font-size:0.76rem;">Test</a>` : '🔒'}</td>
    `;
    tbody.appendChild(tr);
  });
}

/* ==========================================================================
   8. PAGE CONTROLLER: MY-BOOKS.HTML (IN-PROGRESS VS COMPLETED + FRIEND PVP CHALLENGE)
   ========================================================================== */
function renderMyBooksPage() {
  const inProgGrid = document.getElementById('myBooksInProgressGrid');
  const compGrid = document.getElementById('myBooksCompletedGrid');
  if (!inProgGrid && !compGrid) return;

  const books = getBooksLibrary();
  const userSt = getUserState();
  const activeBookId = getActiveBookId();
  const globalStat = computeStatisticalKnowledge(null);

  const gStatEl = document.getElementById('myBooksGlobalStat');
  if (gStatEl) {
    gStatEl.textContent = `${t('statAvgLabel')} ${globalStat.avgPct}% (${globalStat.avgPointsFormatted}/10) • ${globalStat.totalAttempts} ${t('attemptsWord')}`;
  }

  const myBooks = books
    .filter(b => userSt.myBookIds.includes(b.id) || b.id === MANDATORY_BOOK_ID)
    .sort((a, b) => (a.id === MANDATORY_BOOK_ID ? -1 : b.id === MANDATORY_BOOK_ID ? 1 : 0));
  const otherBooks = books.filter(b => !userSt.myBookIds.includes(b.id) && b.id !== MANDATORY_BOOK_ID);

  const inProgressBooks = [];
  const completedBooks = [];
  myBooks.forEach(bk => {
    const ov = compileBookOverview(bk);
    if (ov.isFinished) completedBooks.push({ bk, ov });
    else inProgressBooks.push({ bk, ov });
  });

  const inProgCountEl = document.getElementById('myBooksInProgressCount');
  const compCountEl = document.getElementById('myBooksCompletedCount');
  if (inProgCountEl) inProgCountEl.textContent = String(inProgressBooks.length);
  if (compCountEl) compCountEl.textContent = String(completedBooks.length);

  function buildMyBookCard(item, idx, isCompletedSection) {
    const { bk, ov } = item;
    const pctDone = ov.totalChapters > 0 ? Math.round((ov.completed / ov.totalChapters) * 100) : 0;
    const isCur = bk.id === activeBookId;
    const isMandatory = bk.id === MANDATORY_BOOK_ID;
    const langBadge = bk.languageMode === 'bilingual' ? 'UZ / RU' : bk.languageMode.toUpperCase();

    const card = document.createElement('div');
    card.className = `book-card ${isCur ? 'active' : ''}`;
    card.style.animationDelay = `${idx * 0.06}s`;
    card.innerHTML = `
      <div class="book-cover-strip" style="background:${bk.coverGradient || 'linear-gradient(135deg,#7c3aed,#a855f7)'}">
        <span class="book-pill">${isMandatory ? t('mandatoryBadge') : `🛡️ ${bk.coverBadge || 'CYBER'}`}</span>
        <span class="book-pill">${langBadge}</span>
      </div>
      <div class="book-body">
        <div class="book-title">${resolveBookText(bk.title, bk)}</div>
        <div class="book-desc">${resolveBookText(bk.description, bk)}</div>
        <div style="margin-top:0.45rem;">
          <div style="display:flex;justify-content:space-between;font-size:0.74rem;font-weight:700;color:var(--text-secondary);">
            <span>${t('completedCount')} ${ov.completed}/${ov.totalChapters}</span>
            <span>${ov.bookStat.avgPct}%</span>
          </div>
          <div class="progress-bar-wrap"><div class="progress-bar-fill" style="width:${pctDone}%;"></div></div>
        </div>
        <div class="book-card-actions">
          <a href="index.html?book=${encodeURIComponent(bk.id)}" class="btn btn-primary" style="padding:0.42rem 0.85rem;font-size:0.8rem;">
            📖 ${t('openReaderBtn')}
          </a>
          ${isCompletedSection ? `
            <button type="button" class="btn btn-challenge btn-challenge-friend" style="padding:0.42rem 0.85rem;font-size:0.8rem;">
              ${t('challengeFriendBtn')}
            </button>
          ` : ''}
          ${!isMandatory ? `<button type="button" class="btn btn-danger btn-rm-shelf" style="padding:0.42rem 0.65rem;font-size:0.78rem;">✕</button>` : ''}
        </div>
      </div>
    `;
    const rmBtn = card.querySelector('.btn-rm-shelf');
    if (rmBtn) rmBtn.onclick = () => { removeBookFromMyBooks(bk.id); renderMyBooksPage(); };
    const chBtn = card.querySelector('.btn-challenge-friend');
    if (chBtn) chBtn.onclick = () => openChallengeModal(bk, ov.bookStat.avgPct || 100);
    return card;
  }

  if (inProgGrid) {
    inProgGrid.innerHTML = '';
    if (inProgressBooks.length === 0) {
      inProgGrid.innerHTML = `<p style="color:var(--success);font-weight:700;font-size:0.9rem;">${t('allInProgressDone')}</p>`;
    } else {
      inProgressBooks.forEach((item, idx) => inProgGrid.appendChild(buildMyBookCard(item, idx, false)));
    }
  }

  if (compGrid) {
    compGrid.innerHTML = '';
    if (completedBooks.length === 0) {
      compGrid.innerHTML = `<p style="color:var(--text-muted);font-size:0.9rem;">${t('noCompletedBooksYet')}</p>`;
    } else {
      completedBooks.forEach((item, idx) => compGrid.appendChild(buildMyBookCard(item, idx, true)));
    }
  }

  // Available Catalog Books to Add to My Books
  const availGrid = document.getElementById('availableCatalogGrid');
  if (availGrid) {
    availGrid.innerHTML = '';
    if (otherBooks.length === 0) {
      availGrid.innerHTML = `<p style="color:var(--text-muted);font-size:0.88rem;">✓ ${t('inMyBooks')}</p>`;
    } else {
      otherBooks.forEach(bk => {
        const langBadge = bk.languageMode === 'bilingual' ? 'UZ / RU' : bk.languageMode.toUpperCase();
        const card = document.createElement('div');
        card.className = 'book-card';
        card.innerHTML = `
          <div class="book-cover-strip" style="background:${bk.coverGradient || 'linear-gradient(135deg,#7c3aed,#a855f7)'}">
            <span class="book-pill">🛡️ ${bk.coverBadge || 'CYBER'}</span>
            <span class="book-pill">${langBadge}</span>
          </div>
          <div class="book-body">
            <div class="book-title">${resolveBookText(bk.title, bk)}</div>
            <div class="book-desc">${resolveBookText(bk.description, bk)}</div>
            <div class="book-card-actions">
              <button type="button" class="btn btn-primary btn-add-now" style="width:100%;font-size:0.82rem;">${t('addToMyBooks')}</button>
            </div>
          </div>
        `;
        card.querySelector('.btn-add-now').onclick = () => { addBookToMyBooks(bk.id); renderMyBooksPage(); };
        availGrid.appendChild(card);
      });
    }
  }

  observeScrollReveals();
}

/* ==========================================================================
   9. PAGE CONTROLLER: TEST.HTML
      - Sticky Top Full-View Status & Liquid Plasma Capsule (NO numeric 0/10 points)
      - Questions Positioned at the Bottom of the Arena
      - Clean 15-Second Plasma-Only Result Reveal (+ Friend PvP Challenge Verdict)
   ========================================================================== */
let examSession = {
  active: false, book: null, chapter: null, chapterIndex: 0,
  attemptNumber: 1, isGuidedRetake: false, challengeMeta: null,
  questions: [], currentIndex: 0, selectedOptionIndex: null,
  responses: [], timerSeconds: 20, timerInterval: null,
  revealRafId: null, restingRafId: null, revealSkipped: false
};

function shuffleArr(arr) {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; }
  return c;
}

function initTestPage() {
  if (!document.getElementById('singleQuestionStage')) return;
  document.body.classList.add('exam-locked');
  bindAntiCheat();

  const params = new URLSearchParams(window.location.search);
  const previewPctParam = params.get('previewPct');
  const isSim = params.get('sim') === '1';
  const book = getActiveBook();
  const chapterId = getActiveChapterId(book);
  const chIdx = Math.max(0, book.chapters.findIndex(c => c.id === chapterId));
  const chapter = book.chapters[chIdx] || book.chapters[0];

  // Admin 15-second plasma preview simulator (?previewPct=...)
  if (previewPctParam !== null && !isNaN(parseInt(previewPctParam, 10))) {
    const p = Math.max(0, Math.min(100, parseInt(previewPctParam, 10)));
    const totalQ = 15;
    const correctCount = Math.round((p / 100) * totalQ);
    const gradeEval = evaluateGrade(p);
    if (!isSim) {
      recordTestAttempt(book.id, chapter.id, {
        chapterId: chapter.id, percentage: gradeEval.percentage, points: gradeEval.points,
        uzGrade: gradeEval.uzGrade, passed: gradeEval.passed, mistakes: totalQ - correctCount,
        correctCount, totalQuestions: totalQ, lastViolation: false, lastResponses: [], timestamp: new Date().toISOString()
      });
    }
    renderSharedHeader();
    launch15SecondSuspenseReveal(book, chapter, chIdx, gradeEval, correctCount, totalQ, 1, null);
    observeScrollReveals();
    return;
  }

  // Friend PvP Challenge Link (?book=...&challenge=1&challenger=...&targetScore=...)
  if (params.get('challenge') === '1') {
    const challenger = (params.get('challenger') || (getLang() === 'uz' ? "Do'st" : "Друг")).slice(0, 32);
    const parsedTarget = parseInt(params.get('targetScore') || '70', 10);
    const targetScore = isNaN(parsedTarget) ? 70 : Math.max(0, Math.min(100, parsedTarget));
    startChallengeExam(book, { bookId: book.id, challenger, targetScore });
    observeScrollReveals();
    return;
  }

  if (!isChapterUnlocked(book, chIdx)) {
    alert(t('lockedChapterMsg'));
    window.location.href = 'index.html';
    return;
  }
  startChapterExam(book, chapter, chIdx);
  observeScrollReveals();
}

function startChallengeExam(book, challengeMeta) {
  if (examSession.revealRafId) cancelAnimationFrame(examSession.revealRafId);
  if (examSession.restingRafId) cancelAnimationFrame(examSession.restingRafId);
  if (examSession.timerInterval) clearInterval(examSession.timerInterval);

  const firstChapter = book.chapters[0];
  let combinedPool = [];
  book.chapters.forEach(ch => {
    (ch.questions || []).forEach((qObj, idx) => {
      combinedPool.push({
        originalIndex: idx,
        q: qObj.q,
        options: qObj.options,
        hint: qObj.hint,
        correctOriginalIndex: qObj.answer,
        optionMap: shuffleArr([0, 1, 2, 3])
      });
    });
  });

  combinedPool = shuffleArr(combinedPool).slice(0, Math.min(12, combinedPool.length));

  examSession = {
    active: true, book, chapter: firstChapter, chapterIndex: 0, attemptNumber: 1,
    isGuidedRetake: false, challengeMeta, questions: combinedPool, currentIndex: 0,
    selectedOptionIndex: null, responses: [], timerSeconds: 20, timerInterval: null,
    revealRafId: null, restingRafId: null, revealSkipped: false
  };

  const banner = document.getElementById('examChallengeBanner');
  if (banner) {
    banner.style.display = 'flex';
    banner.innerHTML = `
      <span>${t('challengeBannerPrefix')} <strong>${escapeAttr(challengeMeta.challenger)}</strong></span>
      <span class="grade-badge grade-5">🎯 ${challengeMeta.targetScore}%</span>
    `;
  }
  const cEtch = document.getElementById('hudPlasmaChallengerEtch');
  if (cEtch) {
    cEtch.style.display = 'block';
    cEtch.style.left = `${challengeMeta.targetScore}%`;
    cEtch.title = `${challengeMeta.challenger}: ${challengeMeta.targetScore}%`;
  }

  document.getElementById('examResultView').style.display = 'none';
  document.getElementById('examStickyTopPanel').style.display = 'flex';
  document.getElementById('examQuestionView').style.display = 'block';

  updateTopExamPlasmaProgress(0, combinedPool.length);
  renderSingleQuestion();
  startQuestionTimer();
}

function startChapterExam(book, chapter, chIdx) {
  if (examSession.revealRafId) cancelAnimationFrame(examSession.revealRafId);
  if (examSession.restingRafId) cancelAnimationFrame(examSession.restingRafId);
  if (examSession.timerInterval) clearInterval(examSession.timerInterval);

  const prog = getBookProgress(book.id);
  const prevRec = prog[chapter.id];
  const nextAttempt = (prevRec ? prevRec.attempts : 0) + 1;
  const isGuidedRetake = nextAttempt >= 2;

  let qPool = (chapter.questions || []).map((qObj, idx) => ({
    originalIndex: idx,
    q: qObj.q,
    options: qObj.options,
    hint: qObj.hint,
    correctOriginalIndex: qObj.answer,
    optionMap: isGuidedRetake ? shuffleArr([0, 1, 2, 3]) : [0, 1, 2, 3]
  }));

  if (isGuidedRetake) qPool = shuffleArr(qPool);
  const quizLimit = localStorage.getItem(STORAGE_KEYS.QUIZ_LIMIT) || '10';
  if (quizLimit === '10' && qPool.length > 10) qPool = shuffleArr(qPool).slice(0, 10);

  examSession = {
    active: true, book, chapter, chapterIndex: chIdx, attemptNumber: nextAttempt,
    isGuidedRetake, challengeMeta: null, questions: qPool, currentIndex: 0, selectedOptionIndex: null,
    responses: [], timerSeconds: 20, timerInterval: null, revealRafId: null, restingRafId: null, revealSkipped: false
  };

  const banner = document.getElementById('examChallengeBanner');
  if (banner) banner.style.display = 'none';
  const cEtch = document.getElementById('hudPlasmaChallengerEtch');
  if (cEtch) cEtch.style.display = 'none';

  document.getElementById('examResultView').style.display = 'none';
  document.getElementById('examStickyTopPanel').style.display = 'flex';
  document.getElementById('examQuestionView').style.display = 'block';

  updateTopExamPlasmaProgress(0, qPool.length);
  renderSingleQuestion();
  startQuestionTimer();
}

function updateTopExamPlasmaProgress(answeredCount, maxCount) {
  const ratio = maxCount > 0 ? Math.min(1, answeredCount / maxCount) : 0;
  const pct = Math.round(ratio * 100);

  // Update TOP Liquid Plasma Reactor / Energy Capsule without exposing numerical 0/10 points!
  const readout = document.getElementById('hudPlasmaReadout');
  if (readout) readout.textContent = `${pct}%`;

  const fillEl = document.getElementById('hudPlasmaFill');
  if (fillEl) {
    fillEl.style.width = `${pct}%`;
    fillEl.classList.toggle('is-charged-pass', pct >= 70 && pct < 86);
    fillEl.classList.toggle('is-charged-high', pct >= 86);
  }
}

function renderSingleQuestion() {
  if (!examSession.active) return;
  const { book, chapter, questions, currentIndex } = examSession;
  const qItem = questions[currentIndex];
  const totalQ = questions.length;

  document.getElementById('examTopicHeaderLabel').textContent = `${resolveBookText(book.title, book)} • ${chapter.section}`;
  document.getElementById('examQuestionCounter').textContent = `${t('questionProgress')} ${currentIndex + 1} / ${totalQ}`;

  const badgeEl = document.getElementById('examAttemptModeBadge');
  badgeEl.textContent = examSession.challengeMeta
    ? `⚔️ vs ${examSession.challengeMeta.challenger}`
    : (examSession.isGuidedRetake ? t('attemptBadge2') : t('attemptBadge1'));
  badgeEl.className = `grade-badge ${examSession.challengeMeta ? 'grade-5' : (examSession.isGuidedRetake ? 'grade-pass70' : 'grade-4')}`;

  const wmEl = document.getElementById('antiAiWatermark');
  if (wmEl) wmEl.textContent = `CYBERBOOKS • ${chapter.section} • Q${currentIndex + 1} • `.repeat(14);

  const letters = ['A', 'B', 'C', 'D'];
  const hintText = resolveBookText(qItem.hint, book);
  const clueHtml = (examSession.isGuidedRetake && hintText)
    ? `<div class="guided-clue-box anim-fade-up"><div class="guided-clue-title">💡 ${t('guidedClueHeader')}</div><div class="guided-clue-text">${hintText}</div></div>`
    : '';

  const optsRaw = Array.isArray(qItem.options)
    ? qItem.options
    : (qItem.options[getEffectiveBookLang(book)] || qItem.options.ru || qItem.options.uz || []);

  const optionsHtml = qItem.optionMap.map((origIdx, dispIdx) => `
    <button type="button" class="option-btn" data-opt-idx="${dispIdx}">
      <span class="option-letter">${letters[dispIdx]}</span>
      <span class="option-text">${optsRaw[origIdx] || ''}</span>
    </button>
  `).join('');

  const stageEl = document.getElementById('singleQuestionStage');
  stageEl.innerHTML = `
    <div class="anim-fade-up">
      <div class="question-prompt">${currentIndex + 1}. ${resolveBookText(qItem.q, book)}</div>
      ${clueHtml}
      <div class="options-grid">${optionsHtml}</div>
    </div>
  `;

  stageEl.querySelectorAll('.option-btn').forEach(btn => {
    btn.onclick = () => {
      examSession.selectedOptionIndex = parseInt(btn.getAttribute('data-opt-idx'), 10);
      stageEl.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      playSfxTone(440, 0.04, 'sine', 0.03);
    };
  });

  const nextBtn = document.getElementById('examNextQuestionBtn');
  const isLast = currentIndex === totalQ - 1;
  nextBtn.textContent = isLast ? `✓ ${t('finishExamBtn')}` : `${t('nextQuestionBtn')} →`;
  nextBtn.onclick = () => submitAnswer(false);
}

function startQuestionTimer() {
  if (examSession.timerInterval) clearInterval(examSession.timerInterval);
  examSession.timerSeconds = 20;
  updateTimerUI();
  examSession.timerInterval = setInterval(() => {
    if (!examSession.active) { clearInterval(examSession.timerInterval); return; }
    examSession.timerSeconds--;
    updateTimerUI();
    if (examSession.timerSeconds <= 0) { clearInterval(examSession.timerInterval); submitAnswer(true); }
  }, 1000);
}

function updateTimerUI() {
  const sec = Math.max(0, examSession.timerSeconds);
  const urgent = sec <= 5;
  document.getElementById('examTimerSeconds').textContent = `${sec}s`;
  const bar = document.getElementById('examTimerBarFill');
  bar.style.width = `${Math.round((sec / 20) * 100)}%`;
  bar.classList.toggle('urgent', urgent);
  document.getElementById('examTimerWidget').classList.toggle('urgent', urgent);
}

function submitAnswer(isTimeout = false) {
  if (!examSession.active) return;
  if (!isTimeout && examSession.selectedOptionIndex === null) {
    const stage = document.getElementById('singleQuestionStage');
    stage.style.outline = '2px solid var(--danger)';
    stage.style.borderRadius = '12px';
    setTimeout(() => { stage.style.outline = ''; }, 450);
    return;
  }

  const qItem = examSession.questions[examSession.currentIndex];
  const chosenOrig = examSession.selectedOptionIndex !== null ? qItem.optionMap[examSession.selectedOptionIndex] : null;
  const isCorrect = chosenOrig !== null && chosenOrig === qItem.correctOriginalIndex;

  examSession.responses.push({
    originalQuestionIndex: qItem.originalIndex,
    chosenOriginalOptionIndex: chosenOrig,
    isCorrect,
    timedOut: isTimeout
  });
  examSession.selectedOptionIndex = null;

  // Update TOP Liquid Plasma Capsule (tracks completion % only)
  updateTopExamPlasmaProgress(examSession.responses.length, examSession.questions.length);

  if (examSession.currentIndex < examSession.questions.length - 1) {
    examSession.currentIndex++;
    renderSingleQuestion();
    startQuestionTimer();
  } else {
    finalizeChapterExam(false, '');
  }
}

function finalizeChapterExam(isViolation = false, reason = '') {
  examSession.active = false;
  if (examSession.timerInterval) { clearInterval(examSession.timerInterval); examSession.timerInterval = null; }

  const { book, chapter, chapterIndex, attemptNumber, challengeMeta, questions, responses } = examSession;
  const totalQ = questions.length || 1;
  const correctCount = isViolation ? 0 : responses.filter(r => r.isCorrect).length;
  const mistakes = totalQ - correctCount;
  const rawPct = isViolation ? 0 : Math.round((correctCount / totalQ) * 100);
  const gradeEval = evaluateGrade(rawPct, isViolation);

  recordTestAttempt(book.id, chapter.id, {
    chapterId: chapter.id,
    percentage: gradeEval.percentage,
    points: gradeEval.points,
    uzGrade: gradeEval.uzGrade,
    passed: gradeEval.passed,
    mistakes,
    correctCount,
    totalQuestions: totalQ,
    lastViolation: isViolation,
    violationReason: reason || null,
    lastResponses: responses,
    timestamp: new Date().toISOString()
  });

  renderSharedHeader();
  launch15SecondSuspenseReveal(book, chapter, chapterIndex, gradeEval, correctCount, totalQ, attemptNumber, challengeMeta);
}

/**
 * UNPREDICTABLE HIGH-TENSION 15-SECOND CURVE GENERATOR
 * Keeps the user in genuine suspense for ~15 seconds so they do NOT know
 * their final result until the animation completes!
 */
function buildSuspenseKeyframes(targetPct) {
  if (targetPct === 0) {
    // Score is 0%: crawls up slowly teasing hope, struggles/stutters, drops back, collapses to 0%!
    return [
      [0.00, 0], [0.16, 8], [0.30, 14], [0.42, 9], [0.58, 12],
      [0.72, 6], [0.85, 3], [0.94, 1], [1.00, 0]
    ];
  }
  if (targetPct < 70) {
    // Failing score (< 70%): crawls slowly, strains slightly above or near target, struggles & vibrates, settles at target!
    const peakTease = Math.min(68.5, targetPct + (targetPct >= 50 ? 4 : 6));
    return [
      [0.00, 0],
      [0.18, Math.round(targetPct * 0.35)],
      [0.36, Math.round(targetPct * 0.62)],
      [0.54, Math.round(targetPct * 0.85)],
      [0.70, peakTease],
      [0.82, Math.max(0, targetPct - 2)],
      [0.92, targetPct + 1],
      [1.00, targetPct]
    ];
  }
  if (targetPct < 85) {
    // Passing score (70% - 84%, incl. EXACT 70%!):
    // Nail-biting stall at 66%-68% before breaking through 70% late in the 15s reveal!
    return [
      [0.00, 0],
      [0.16, 22],
      [0.34, 46],
      [0.50, 61],
      [0.64, 67],
      [0.74, 68.8], // Peak tension right below 70%!
      [0.83, Math.max(70.5, targetPct - 1)],
      [0.93, targetPct],
      [1.00, targetPct]
    ];
  }
  // Very High Score (85% - 100%):
  // Suspenseful slow build -> pauses at 68% -> surges swiftly past 85% -> smooth deceleration settle!
  return [
    [0.00, 0],
    [0.15, 24],
    [0.32, 48],
    [0.48, 65],
    [0.58, 69], // Tension hold!
    [0.72, 82], // Surge!
    [0.85, Math.min(99, targetPct - 2)],
    [0.94, Math.min(100, targetPct - 0.5)],
    [1.00, targetPct]
  ];
}

function sampleKeyframes(keyframes, normT) {
  if (normT <= 0) return keyframes[0][1];
  if (normT >= 1) return keyframes[keyframes.length - 1][1];
  for (let i = 0; i < keyframes.length - 1; i++) {
    const [t0, v0] = keyframes[i];
    const [t1, v1] = keyframes[i + 1];
    if (normT >= t0 && normT <= t1) {
      const local = (normT - t0) / (t1 - t0 || 1);
      // Smoothstep easing between keyframes
      const s = local * local * (3 - 2 * local);
      return v0 + (v1 - v0) * s;
    }
  }
  return keyframes[keyframes.length - 1][1];
}

function launch15SecondSuspenseReveal(book, chapter, chapterIndex, gradeEval, correctCount, totalQ, attemptNumber, challengeMeta = null) {
  document.getElementById('examQuestionView').style.display = 'none';
  document.getElementById('examStickyTopPanel').style.display = 'none';
  const rView = document.getElementById('examResultView');
  rView.style.display = 'block';

  const mistakes = totalQ - correctCount;
  const overview = compileBookOverview(book);
  const canContinue = gradeEval.passed || attemptNumber >= 2;
  const isAttempt1Fail = !gradeEval.passed && attemptNumber === 1;
  const hasNextChapter = !challengeMeta && chapterIndex < book.chapters.length - 1;
  const nextChapter = hasNextChapter ? book.chapters[chapterIndex + 1] : null;

  const plasmaBubbles = [
    { bx: 8,  bs: 4, bd: 2.3, delay: 0.1, drift: 5 },
    { bx: 18, bs: 3, bd: 2.8, delay: 0.9, drift: -4 },
    { bx: 29, bs: 5, bd: 2.5, delay: 0.4, drift: 6 },
    { bx: 41, bs: 3, bd: 2.1, delay: 1.3, drift: -5 },
    { bx: 52, bs: 5, bd: 2.7, delay: 0.6, drift: 4 },
    { bx: 63, bs: 4, bd: 2.2, delay: 1.5, drift: -6 },
    { bx: 74, bs: 3, bd: 2.6, delay: 0.3, drift: 5 },
    { bx: 84, bs: 5, bd: 2.0, delay: 1.0, drift: -4 },
    { bx: 91, bs: 4, bd: 2.4, delay: 0.7, drift: 4 },
    { bx: 96, bs: 3, bd: 1.9, delay: 1.6, drift: -3 }
  ];

  let pvpVerdictHtml = '';
  if (challengeMeta) {
    const won = gradeEval.percentage > challengeMeta.targetScore;
    const tied = gradeEval.percentage === challengeMeta.targetScore;
    const pvpClass = won ? 'pvp-win' : (tied ? '' : 'pvp-lose');
    const pvpHeadline = won ? t('pvpWinTitle') : (tied ? t('pvpTieTitle') : t('pvpLoseTitle'));
    pvpVerdictHtml = `
      <div class="pvp-verdict-card ${pvpClass}">
        <div style="font-size:1.08rem;font-weight:900;">${pvpHeadline}</div>
        <div style="font-family:var(--font-mono);font-size:0.95rem;font-weight:800;">
          YOU: ${gradeEval.percentage}% &nbsp;vs&nbsp; ${escapeAttr(challengeMeta.challenger)}: ${challengeMeta.targetScore}%
        </div>
        <button type="button" class="btn btn-challenge" id="pvpChallengeBackBtn" style="margin-top:0.35rem;font-size:0.82rem;padding:0.48rem 0.95rem;">
          ${t('challengeBackBtn')}
        </button>
      </div>
    `;
  }

  rView.innerHTML = `
    <div class="suspense-stage-pill" id="suspenseStatusPill">
      <span class="shield-dot" style="background:var(--accent-bright);"></span>
      <span id="suspensePhaseText">${t('suspensePhase1')}</span>
      <span id="suspenseTimerClock" style="opacity:0.85;">15.0s</span>
    </div>

    <!-- TOP LIQUID PLASMA REACTOR / ENERGY CAPSULE PROGRESS BAR ONLY -->
    <div class="plasma-reactor-wrap" id="resultTopPlasmaCapsule">
      <div class="plasma-reactor-header">
        <span class="plasma-reactor-title">
          <span class="plasma-core-dot" aria-hidden="true"></span>
          <span>${t('topSliderTitle')}</span>
        </span>
        <span class="plasma-reactor-readout" id="resultPlasmaReadout">0%</span>
      </div>

      <div class="plasma-capsule-shell">
        <div class="plasma-pass-etch" title="70% Pass Threshold"></div>
        ${challengeMeta ? `<div class="plasma-challenger-etch" style="left:${challengeMeta.targetScore}%;" title="${escapeAttr(challengeMeta.challenger)}: ${challengeMeta.targetScore}%"></div>` : ''}
        <div class="plasma-liquid-fill is-realtime" id="resultPlasmaFill" style="width: 0%;">
          <div class="plasma-shimmer-stream"></div>
          <div class="plasma-bubbles-layer" aria-hidden="true">
            ${plasmaBubbles.map(b => `<span class="plasma-bubble" style="--bx:${b.bx}%;--bs:${b.bs}px;--bd:${b.bd}s;--bdelay:${b.delay}s;--bdrift:${b.drift}px;"></span>`).join('')}
          </div>
          <div class="plasma-wave-edge" aria-hidden="true">
            <span class="plasma-wave-crest wave-a"></span>
            <span class="plasma-wave-crest wave-b"></span>
          </div>
        </div>
      </div>

      <div class="plasma-capsule-scale">
        <span>0%</span>
        <span class="plasma-pass-tag">70% PASS</span>
        <span>100%</span>
      </div>
    </div>

    <div class="result-clean-pct" id="resultCleanPctValue">0%</div>

    <h2 id="finalVerdictHeading" style="font-size:1.35rem;font-weight:900;margin-bottom:0.8rem;min-height:2rem;color:var(--accent-bright);">
      ...
    </h2>

    <div id="skipSuspenseWrap" style="margin-bottom:0.8rem;">
      <button type="button" class="btn btn-secondary" id="skipSuspenseBtn" style="padding:0.35rem 0.85rem;font-size:0.76rem;opacity:0.78;">
        ⏭ ${t('suspenseSkipBtn')}
      </button>
    </div>

    <!-- HIDDEN UNTIL 15-SECOND PLASMA REVEAL LOCKS IN! -->
    <div id="postRevealDetails" style="display:none;">
      <div style="margin-bottom:0.9rem;">
        <span class="grade-badge ${gradeEval.badgeClass}" style="font-size:0.96rem;padding:0.4rem 1rem;">${gradeEval.label}</span>
        <span class="mistake-pill" style="margin-left:0.45rem;">✕ ${mistakes} / ${totalQ} ${t('mistakesWord')}</span>
      </div>

      ${pvpVerdictHtml}

      <div class="retake-policy-box ${isAttempt1Fail ? 'locked-attempt1' : (!gradeEval.passed ? 'unlocked-attempt2' : 'passed-box')}">
        <p style="font-weight:600;font-size:0.9rem;">
          ${isAttempt1Fail ? t('attempt1FailPolicy') : (!gradeEval.passed ? t('attempt2DonePolicy') : t('passPolicyMsg'))}
        </p>
      </div>

      <div class="action-btn-group" style="justify-content:center;margin-top:1.15rem;">
        <button type="button" class="btn ${isAttempt1Fail ? 'btn-danger' : 'btn-secondary'}" id="resultRetakeBtn">
          🔄 ${isAttempt1Fail ? t('retakeMandatoryBtn') : t('retakeOptionalBtn')}
        </button>
        <a href="review.html?book=${encodeURIComponent(book.id)}&chapter=${chapter.id}" class="btn btn-secondary">💡 ${t('reviewBtn')}</a>
        ${hasNextChapter ? `
          <button type="button" class="btn ${canContinue ? 'btn-success' : 'btn-secondary'}" id="resultNextChapterBtn" ${!canContinue ? 'disabled' : ''}>
            ${canContinue ? `➡️ ${t('nextChapterBtn')} (${nextChapter.section})` : `🔒 ${t('nextChapterLockedBtn')}`}
          </button>
        ` : `
          <a href="index.html?book=${encodeURIComponent(book.id)}#finalReportSection" class="btn btn-success">🏆 ${t('finalReportTitle')}</a>
        `}
      </div>

      <!-- PERSISTENT CUMULATIVE "AVERAGE STATISTICAL KNOWLEDGE" PANEL -->
      <div class="compiled-avg-card anim-smooth-settle ${overview.isFinished ? 'book-finished' : ''}">
        ${overview.isFinished ? `<div style="font-weight:900;color:var(--success);font-size:1rem;margin-bottom:0.5rem;">${t('bookFinishedBanner')}</div>` : ''}
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;">
          <div>
            <div style="font-weight:900;font-size:1.02rem;">📊 ${t('statCardTitle')}</div>
            <div style="font-size:0.8rem;color:var(--text-muted);">
              ${resolveBookText(book.title, book)} • ${overview.bookStat.totalAttempts} ${t('attemptsWord')} (${overview.completed}/${overview.totalChapters})
            </div>
          </div>
          <span class="grade-badge ${overview.bookStat.avgEval.badgeClass}" style="font-size:1rem;padding:0.35rem 0.9rem;">
            ${overview.bookStat.avgPct}% (${overview.bookStat.avgPointsFormatted} / 10)
          </span>
        </div>
        <div class="progress-bar-wrap" style="height:12px;margin-top:0.85rem;">
          <div class="progress-bar-fill" style="width:${overview.bookStat.avgPct}%;"></div>
        </div>
      </div>
    </div>
  `;

  // Bind post-reveal buttons
  document.getElementById('resultRetakeBtn').onclick = () => challengeMeta
    ? startChallengeExam(book, challengeMeta)
    : startChapterExam(book, chapter, chapterIndex);

  const pvpBackBtn = document.getElementById('pvpChallengeBackBtn');
  if (pvpBackBtn) pvpBackBtn.onclick = () => openChallengeModal(book, gradeEval.percentage);

  const nBtn = document.getElementById('resultNextChapterBtn');
  if (nBtn && canContinue && nextChapter) {
    nBtn.onclick = () => {
      setActiveChapterId(book.id, nextChapter.id);
      window.location.href = `index.html?book=${encodeURIComponent(book.id)}&topic=${nextChapter.id}`;
    };
  }

  // Run the ~15-SECOND Stable-Page Reveal driven strictly by the TOP Liquid Plasma Reactor Capsule!
  const DURATION_MS = 15000;
  const keyframes = buildSuspenseKeyframes(gradeEval.percentage);
  const cleanPctEl = document.getElementById('resultCleanPctValue');
  const plasmaReadout = document.getElementById('resultPlasmaReadout');
  const plasmaFill = document.getElementById('resultPlasmaFill');
  const phaseText = document.getElementById('suspensePhaseText');
  const clockText = document.getElementById('suspenseTimerClock');
  const heading = document.getElementById('finalVerdictHeading');

  let startTime = performance.now();
  let lastBeepStep = -1;
  let crossed70 = false;
  let crossed85 = false;
  let finished = false;
  if (examSession.restingRafId) {
    cancelAnimationFrame(examSession.restingRafId);
    examSession.restingRafId = null;
  }

  function getActiveColor(valPct) {
    if (valPct >= 86) return '#10b981';
    if (valPct >= 70) return '#38bdf8';
    if (valPct >= 50) return '#f59e0b';
    return '#f43f5e';
  }

  function updateTopPlasmaCapsule(valPct, isSettled = false) {
    if (!plasmaFill) return;
    const clamped = Math.max(0, Math.min(100, valPct));
    plasmaFill.style.width = `${clamped.toFixed(2)}%`;

    plasmaFill.classList.toggle('is-charged-pass', clamped >= 70 && clamped < 86);
    plasmaFill.classList.toggle('is-charged-high', clamped >= 86);
    plasmaFill.classList.toggle('is-settled-fail', isSettled && !gradeEval.passed);
  }

  function applyVisualValues(valPct, isSettled = false) {
    const clamped = Math.max(0, Math.min(100, valPct));
    const displayInt = Math.round(clamped);
    const col = getActiveColor(clamped);

    if (cleanPctEl) {
      cleanPctEl.textContent = `${displayInt}%`;
      cleanPctEl.style.color = col;
    }
    if (plasmaReadout) plasmaReadout.textContent = `${displayInt}%`;

    updateTopPlasmaCapsule(clamped, isSettled);
  }

  function finishReveal() {
    if (finished) return;
    finished = true;
    if (examSession.revealRafId) cancelAnimationFrame(examSession.revealRafId);

    const finalCol = gradeEval.passed ? (gradeEval.isExact70 ? '#38bdf8' : '#10b981') : '#f43f5e';
    applyVisualValues(gradeEval.percentage, true);
    if (cleanPctEl) {
      cleanPctEl.textContent = `${gradeEval.percentage}%`;
      cleanPctEl.style.color = finalCol;
    }
    if (plasmaReadout) plasmaReadout.textContent = `${gradeEval.percentage}%`;

    heading.style.color = finalCol;
    heading.textContent = !gradeEval.passed
      ? t('badScoreHeadline')
      : (gradeEval.isExact70 ? t('exact70Headline') : t('goodScoreHeadline'));

    document.getElementById('suspenseStatusPill').style.display = 'none';
    document.getElementById('skipSuspenseWrap').style.display = 'none';
    const postDetails = document.getElementById('postRevealDetails');
    postDetails.style.display = 'block';
    postDetails.classList.add('anim-smooth-settle');

    if (gradeEval.passed) {
      playSfxTone(523.25, 0.14, 'triangle', 0.06);
      setTimeout(() => playSfxTone(659.25, 0.14, 'triangle', 0.06), 110);
      setTimeout(() => playSfxTone(783.99, 0.24, 'triangle', 0.07), 220);
    } else {
      playSfxTone(220, 0.22, 'sawtooth', 0.05);
      setTimeout(() => playSfxTone(170, 0.3, 'sawtooth', 0.05), 180);
    }
  }

  document.getElementById('skipSuspenseBtn').onclick = finishReveal;

  function frame(now) {
    if (finished) return;
    const elapsed = now - startTime;
    const normT = Math.min(1, elapsed / DURATION_MS);
    const remSec = Math.max(0, (DURATION_MS - elapsed) / 1000);
    clockText.textContent = `${remSec.toFixed(1)}s`;

    const curPct = sampleKeyframes(keyframes, normT);
    applyVisualValues(curPct, false);

    // Phase captions (no whole-page shaking!)
    if (normT < 0.25) phaseText.textContent = t('suspensePhase1');
    else if (normT < 0.55) phaseText.textContent = t('suspensePhase2');
    else if (normT < 0.85) phaseText.textContent = t('suspensePhase3');
    else phaseText.textContent = t('suspensePhase4');

    // Subtle audio chime when plasma crosses 70% and 85%
    if (gradeEval.passed && !crossed70 && curPct >= 70) {
      crossed70 = true;
      playSfxTone(740, 0.14, 'triangle', 0.06);
    }
    if (gradeEval.passed && !crossed85 && curPct >= 85) {
      crossed85 = true;
      playSfxTone(880, 0.14, 'triangle', 0.06);
    }

    const beepStep = Math.floor(elapsed / 850);
    if (beepStep !== lastBeepStep && normT < 0.96) {
      lastBeepStep = beepStep;
      playSfxTone(320 + Math.round(curPct * 3), 0.04, 'sine', 0.025);
    }

    if (normT < 1) {
      examSession.revealRafId = requestAnimationFrame(frame);
    } else {
      finishReveal();
    }
  }

  examSession.revealRafId = requestAnimationFrame(frame);
}

let antiCheatSetup = false;
function bindAntiCheat() {
  if (antiCheatSetup) return;
  antiCheatSetup = true;
  document.addEventListener('contextmenu', e => e.preventDefault());
  ['copy', 'cut', 'paste'].forEach(ev => document.addEventListener(ev, e => e.preventDefault()));
  window.addEventListener('keydown', e => {
    const k = (e.key || '').toLowerCase();
    if (e.key === 'PrintScreen' || e.key === 'F12' || (e.metaKey && e.shiftKey && k === 's')) {
      e.preventDefault();
      if (examSession.active) finalizeChapterExam(true, `Security Shortcut (${e.key})`);
    }
    if ((e.ctrlKey || e.metaKey) && ['c', 'v', 'a', 'u'].includes(k)) e.preventDefault();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && examSession.active) finalizeChapterExam(true, 'Tab Switched');
  });
}

/* ==========================================================================
   10. PAGE CONTROLLER: UPLOAD.HTML (AUTH-GATED CYBERSECURITY UPLOADER)
   ========================================================================== */
let uploadChaptersDraft = [{ id: 1, section: "Глава 1 / 1-bob", title: "", summary: "", audioUrl: "", audioFile: null, rawTests: "" }];

function renderUploadPage() {
  const gateBox = document.getElementById('uploadAuthGate');
  const formWrap = document.getElementById('uploadFormSection');
  if (!gateBox || !formWrap) return;

  const user = getCurrentUser();
  if (!user) {
    gateBox.style.display = 'block';
    formWrap.style.display = 'none';
    document.getElementById('gateOpenRegisterBtn').onclick = () => openAuthModal('register');
    document.getElementById('gateOpenLoginBtn').onclick = () => openAuthModal('login');
    return;
  }

  gateBox.style.display = 'none';
  formWrap.style.display = 'block';
  const authorEl = document.getElementById('upBookAuthor');
  if (authorEl && !authorEl.value) authorEl.value = user.name;

  renderUploadChapterBuilders();

  document.getElementById('addUploadChapterBtn').onclick = () => {
    syncUploadChaptersFromDOM();
    const n = uploadChaptersDraft.length + 1;
    uploadChaptersDraft.push({ id: n, section: `Глава ${n} / ${n}-bob`, title: "", summary: "", audioUrl: "", audioFile: null, rawTests: "" });
    renderUploadChapterBuilders();
  };

  document.getElementById('communityUploadForm').onsubmit = async (e) => {
    e.preventDefault();
    syncUploadChaptersFromDOM();
    const title = document.getElementById('upBookTitle').value.trim();
    const author = document.getElementById('upBookAuthor').value.trim() || user.name;
    const langMode = document.getElementById('upBookLang').value; // Preserves original uploaded language!
    const category = document.getElementById('upBookCategory').value;
    const desc = document.getElementById('upBookDesc').value.trim();
    const errBox = document.getElementById('uploadValidationMsg');

    const combinedText = uploadChaptersDraft.map(c => `${c.title} ${c.summary} ${c.rawTests}`).join(' ');
    if (!isCybersecurityContent(title, desc, combinedText)) {
      errBox.style.display = 'block';
      errBox.className = 'retake-policy-box locked-attempt1';
      errBox.textContent = getLang() === 'uz'
        ? "⛔ RAD ETILDI: Faqat KIBERXAVFSIZLIK mavzusidagi kitoblar qabul qilinadi!"
        : "⛔ ОТКЛОНЕНО: Принимаются только книги по теме КИБЕРБЕЗОПАСНОСТИ!";
      return;
    }

    const newBookId = `book-user-${Date.now()}`;
    const builtChapters = [];
    for (let i = 0; i < uploadChaptersDraft.length; i++) {
      const ch = uploadChaptersDraft[i];
      if (!ch.title.trim()) continue;
      let audioFileKey = '';
      if (ch.audioFile) {
        audioFileKey = `audio_${newBookId}_ch${i + 1}`;
        await AudioVault.saveAudioFile(audioFileKey, ch.audioFile);
      }
      let parsedQs = parseBulkTestText(ch.rawTests, langMode);
      if (parsedQs.length === 0) {
        parsedQs = [{
          q: langMode === 'ru' ? `Главная цель главы «${ch.title}» в кибербезопасности?` : `«${ch.title}» bobining kiberxavfsizlikdagi maqsadi?`,
          options: langMode === 'ru'
            ? ["Повышение защиты данных и систем", "Отключение паролей", "Удаление антивируса", "Раскрытие секретов"]
            : ["Ma'lumotlar va tizimlar himoyasini kuchaytirish", "Parollarni o'chirish", "Antivirusni o'chirish", "Maxfiy kodni tarqatish"],
          answer: 0,
          hint: langMode === 'ru' ? "Опирайтесь на принципы защиты данных." : "Ma'lumotlarni himoyalash tamoyilini eslang."
        }];
      }
      builtChapters.push({
        id: i + 1,
        section: ch.section || `${i + 1}§`,
        title: ch.title.trim(),
        summary: ch.summary.includes('<') ? ch.summary : `<p>${ch.summary.replace(/\n/g, '</p><p>')}</p>`,
        audioUrl: ch.audioUrl.trim(),
        audioFileKey,
        questions: parsedQs
      });
    }

    const newBook = {
      id: newBookId,
      isOfficial: false,
      isCommunity: true,
      uploadedByUserId: user.id,
      languageMode: langMode, // Stays strictly in uploaded language!
      category,
      coverGradient: 'linear-gradient(135deg, #5b21b6 0%, #9333ea 60%, #c084fc 100%)',
      coverBadge: `USER • ${langMode.toUpperCase()}`,
      author,
      title,
      description: desc || category,
      chapters: builtChapters
    };

    const library = getBooksLibrary();
    library.push(newBook);
    saveBooksLibrary(library);
    addBookToMyBooks(newBook.id);
    setActiveBookId(newBook.id);
    setActiveChapterId(newBook.id, 1);

    errBox.style.display = 'block';
    errBox.className = 'retake-policy-box passed-box anim-smooth-settle';
    errBox.textContent = getLang() === 'uz'
      ? `✅ Kitob nashr etildi va 'Mening kitoblarim' oynasiga qo'shildi! (${langMode.toUpperCase()})`
      : `✅ Книга опубликована и добавлена в «Мои книги»! Язык (${langMode.toUpperCase()}) сохранён.`;

    setTimeout(() => { window.location.href = 'my-books.html'; }, 1000);
  };
  observeScrollReveals();
}

function renderUploadChapterBuilders() {
  const container = document.getElementById('uploadChaptersContainer');
  if (!container) return;
  container.innerHTML = '';
  uploadChaptersDraft.forEach((ch, idx) => {
    const card = document.createElement('div');
    card.className = 'chapter-builder-card anim-fade-up';
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.8rem;">
        <strong>📖 Chapter / Глава #${idx + 1}</strong>
        ${uploadChaptersDraft.length > 1 ? `<button type="button" class="btn btn-danger" data-rm-ch="${idx}" style="padding:0.22rem 0.6rem;font-size:0.76rem;">✕</button>` : ''}
      </div>
      <div class="bilingual-grid-2col">
        <div class="form-group"><label class="form-label">Bob raqami / Номер</label><input type="text" class="form-control up-ch-sec" value="${escapeAttr(ch.section)}"></div>
        <div class="form-group"><label class="form-label">Bob sarlavhasi / Название *</label><input type="text" class="form-control up-ch-title" value="${escapeAttr(ch.title)}" required></div>
      </div>
      <div class="form-group"><label class="form-label">Bob matni / Текст *</label><textarea class="form-control up-ch-summary" required>${escapeAttr(ch.summary)}</textarea></div>
      <div class="bilingual-grid-2col">
        <div class="form-group"><label class="form-label">🎵 Audio fayl (.mp3/.wav)</label><input type="file" accept="audio/*" class="form-control up-ch-audiofile"></div>
        <div class="form-group"><label class="form-label">Audio URL</label><input type="text" class="form-control up-ch-audiourl" value="${escapeAttr(ch.audioUrl)}"></div>
      </div>
      <div class="form-group"><label class="form-label">📝 Testlar (1. Вопрос? A) ... B) ... Правильный ответ: A)</label><textarea class="form-control up-ch-tests">${escapeAttr(ch.rawTests)}</textarea></div>
    `;
    const rm = card.querySelector('[data-rm-ch]');
    if (rm) rm.onclick = () => { syncUploadChaptersFromDOM(); uploadChaptersDraft.splice(idx, 1); renderUploadChapterBuilders(); };
    card.querySelector('.up-ch-audiofile').onchange = (ev) => { uploadChaptersDraft[idx].audioFile = ev.target.files[0] || null; };
    container.appendChild(card);
  });
}

function syncUploadChaptersFromDOM() {
  document.querySelectorAll('#uploadChaptersContainer .chapter-builder-card').forEach((card, idx) => {
    if (!uploadChaptersDraft[idx]) return;
    uploadChaptersDraft[idx].section = card.querySelector('.up-ch-sec').value;
    uploadChaptersDraft[idx].title = card.querySelector('.up-ch-title').value;
    uploadChaptersDraft[idx].summary = card.querySelector('.up-ch-summary').value;
    uploadChaptersDraft[idx].audioUrl = card.querySelector('.up-ch-audiourl').value;
    uploadChaptersDraft[idx].rawTests = card.querySelector('.up-ch-tests').value;
  });
}

/* ==========================================================================
   11. PAGE CONTROLLER: REVIEW.HTML & ADMIN.HTML
   ========================================================================== */
function renderReviewPage() {
  const listEl = document.getElementById('reviewQuestionsList');
  if (!listEl) return;

  const books = getBooksLibrary();
  const book = getActiveBook();
  const chapterId = getActiveChapterId(book);
  const chapter = book.chapters.find(c => c.id === chapterId) || book.chapters[0];
  const rec = getBookProgress(book.id)[chapter.id];

  const bookSelEl = document.getElementById('reviewBookSelect');
  if (bookSelEl) {
    bookSelEl.innerHTML = books.map(b => `<option value="${b.id}" ${b.id === book.id ? 'selected' : ''}>📖 ${escapeAttr(resolveBookText(b.title, b))}</option>`).join('');
    bookSelEl.onchange = () => {
      setActiveBookId(bookSelEl.value);
      renderReviewPage();
    };
  }

  const selEl = document.getElementById('reviewTopicSelect');
  selEl.innerHTML = book.chapters.map(c => `<option value="${c.id}" ${c.id === chapter.id ? 'selected' : ''}>${c.section}: ${escapeAttr(resolveBookText(c.title, book))}</option>`).join('');
  selEl.onchange = () => { setActiveChapterId(book.id, parseInt(selEl.value, 10)); renderReviewPage(); };

  // Clean summary bar without revealing per-question right/wrong answer keys
  const sumSpot = document.getElementById('reviewGradeSummarySpot');
  if (rec && rec.attempts > 0) {
    const ev = evaluateGrade(rec.percentage, rec.lastViolation);
    sumSpot.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.85rem;">
        <div><span class="grade-badge ${ev.badgeClass}">${ev.label}</span></div>
        <div class="action-btn-group">
          <a href="test.html?book=${encodeURIComponent(book.id)}&chapter=${chapter.id}" class="btn btn-primary">🔄 ${t('retakeOptionalBtn')}</a>
          <a href="index.html?book=${encodeURIComponent(book.id)}&topic=${chapter.id}" class="btn btn-secondary">📖 ${t('backToReaderBtn')}</a>
        </div>
      </div>`;
  } else {
    sumSpot.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.85rem;">
        <span class="grade-badge grade-none">${t('statusNotStarted')}</span>
        <div class="action-btn-group">
          <a href="test.html?book=${encodeURIComponent(book.id)}&chapter=${chapter.id}" class="btn btn-primary">🎯 ${t('startTestBtn')}</a>
          <a href="index.html?book=${encodeURIComponent(book.id)}&topic=${chapter.id}" class="btn btn-secondary">📖 ${t('backToReaderBtn')}</a>
        </div>
      </div>`;
  }

  // Show ONLY conceptual explanations (hints) — NEVER expose ✓ OK / ✕ Mistakes badges or answer keys
  listEl.innerHTML = '';
  (chapter.questions || []).forEach((qItem, idx) => {
    const card = document.createElement('div');
    card.className = 'review-question-card';
    card.innerHTML = `
      <div class="review-q-header"><strong>${idx + 1}. ${resolveBookText(qItem.q, book)}</strong></div>
      <div class="conceptual-analysis-panel">
        <div style="font-size:0.76rem;font-weight:800;color:var(--accent-bright);text-transform:uppercase;">💡 ${t('guidedClueHeader')}</div>
        <div style="font-size:0.92rem;margin-top:4px;line-height:1.55;">${resolveBookText(qItem.hint, book)}</div>
      </div>`;
    listEl.appendChild(card);
  });

  observeScrollReveals();
}

function renderAdminPage() {
  const loginBox = document.getElementById('adminLoginSection');
  const dashBox = document.getElementById('adminDashboardSection');
  if (!loginBox || !dashBox) return;

  if (localStorage.getItem(STORAGE_KEYS.ADMIN_AUTH) !== 'true') {
    loginBox.style.display = 'block'; dashBox.style.display = 'none';
    document.getElementById('adminLoginForm').onsubmit = (e) => {
      e.preventDefault();
      if (document.getElementById('adminPasswordInput').value.trim() === (localStorage.getItem(STORAGE_KEYS.ADMIN_PASS) || 'admin123')) {
        localStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, 'true'); renderAdminPage();
      } else {
        const err = document.getElementById('adminLoginError');
        err.style.display = 'block'; err.textContent = "Wrong password! Default: admin123";
      }
    };
    observeScrollReveals();
    return;
  }

  loginBox.style.display = 'none'; dashBox.style.display = 'block';
  document.getElementById('adminLogoutBtn').onclick = () => { localStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH); renderAdminPage(); };

  const books = getBooksLibrary();
  const bookSel = document.getElementById('adminBookSelector');
  const chSel = document.getElementById('adminTopicSelector');
  let selBookId = bookSel.value && books.some(b => b.id === bookSel.value) ? bookSel.value : books[0].id;
  bookSel.innerHTML = books.map(b => `<option value="${b.id}" ${b.id === selBookId ? 'selected' : ''}>${b.isOfficial ? '★' : '🌐'} ${escapeAttr(resolveBookText(b.title, b))} [${b.languageMode.toUpperCase()}]</option>`).join('');

  const populateChapters = () => {
    const curBooks = getBooksLibrary();
    const bk = curBooks.find(b => b.id === selBookId) || curBooks[0];
    let chId = parseInt(chSel.value, 10);
    if (!bk.chapters.some(c => c.id === chId)) chId = bk.chapters[0].id;
    chSel.innerHTML = bk.chapters.map(c => `<option value="${c.id}" ${c.id === chId ? 'selected' : ''}>${c.section}: ${escapeAttr(resolveBookText(c.title, bk))} (${c.questions.length} Q)</option>`).join('');
    populateAdminChapterEditor(bk.id, chId);
  };
  bookSel.onchange = () => { selBookId = bookSel.value; populateChapters(); };
  chSel.onchange = () => populateAdminChapterEditor(selBookId, parseInt(chSel.value, 10));
  populateChapters();

  // Fixed 15-Second Plasma-Only Simulators (preserve selected book/chapter without mutating scores!)
  const bind = (id, fn) => { const el = document.getElementById(id); if (el) el.onclick = fn; };
  const launchSim = (pct) => {
    const bId = bookSel.value || selBookId || MANDATORY_BOOK_ID;
    const cId = chSel.value || '1';
    window.location.href = `test.html?book=${encodeURIComponent(bId)}&chapter=${encodeURIComponent(cId)}&previewPct=${pct}&sim=1`;
  };
  bind('adminSim0',  () => launchSim(0));
  bind('adminSim55', () => launchSim(55));
  bind('adminSim70', () => launchSim(70));
  bind('adminSim93', () => launchSim(93));
  bind('adminResetDefaultBtn', () => { localStorage.removeItem(STORAGE_KEYS.BOOKS); renderAdminPage(); alert('Book 1 (250 Q) restored!'); });
  observeScrollReveals();
}

async function populateAdminChapterEditor(bookId, chapterId) {
  const books = getBooksLibrary();
  const book = books.find(b => b.id === bookId) || books[0];
  const chapter = book.chapters.find(c => c.id === chapterId) || book.chapters[0];
  const isBi = book.languageMode === 'bilingual';

  document.getElementById('adminTitleUz').value = isBi ? (chapter.title.uz || '') : (typeof chapter.title === 'string' ? chapter.title : '');
  document.getElementById('adminTitleRu').value = isBi ? (chapter.title.ru || '') : (typeof chapter.title === 'string' ? chapter.title : '');
  document.getElementById('adminSummaryUz').value = isBi ? (chapter.summary.uz || '') : (typeof chapter.summary === 'string' ? chapter.summary : '');
  document.getElementById('adminSummaryRu').value = isBi ? (chapter.summary.ru || '') : (typeof chapter.summary === 'string' ? chapter.summary : '');
  document.getElementById('adminAudioUz').value = typeof chapter.audioUrl === 'object' ? (chapter.audioUrl.uz || '') : (chapter.audioUrl || '');
  document.getElementById('adminAudioRu').value = typeof chapter.audioUrl === 'object' ? (chapter.audioUrl.ru || '') : (chapter.audioUrl || '');

  await refreshAdminAudioZone('uz', book, chapter);
  await refreshAdminAudioZone('ru', book, chapter);

  const bulkArea = document.getElementById('adminBulkTestInput');
  const applyBulk = (replace) => {
    const parsed = parseBulkTestText(bulkArea.value.trim(), book.languageMode);
    if (!parsed.length) return alert('No valid questions detected.');
    chapter.questions = replace ? parsed : [...chapter.questions, ...parsed];
    saveBooksLibrary(books); bulkArea.value = '';
    renderAdminQuestionsList(book, chapter, books);
    showAdminToast(`✓ Imported ${parsed.length} Q!`);
  };
  document.getElementById('adminBulkAppendBtn').onclick = () => applyBulk(false);
  document.getElementById('adminBulkReplaceBtn').onclick = () => applyBulk(true);

  renderAdminQuestionsList(book, chapter, books);

  document.getElementById('adminSaveTopicBtn').onclick = () => {
    if (isBi) {
      chapter.title = { uz: document.getElementById('adminTitleUz').value, ru: document.getElementById('adminTitleRu').value };
      chapter.summary = { uz: document.getElementById('adminSummaryUz').value, ru: document.getElementById('adminSummaryRu').value };
      chapter.audioUrl = { uz: document.getElementById('adminAudioUz').value.trim(), ru: document.getElementById('adminAudioRu').value.trim() };
    } else {
      chapter.title = book.languageMode === 'ru' ? document.getElementById('adminTitleRu').value : document.getElementById('adminTitleUz').value;
      chapter.summary = book.languageMode === 'ru' ? document.getElementById('adminSummaryRu').value : document.getElementById('adminSummaryUz').value;
      chapter.audioUrl = book.languageMode === 'ru' ? document.getElementById('adminAudioRu').value.trim() : document.getElementById('adminAudioUz').value.trim();
    }
    saveBooksLibrary(books);
    showAdminToast(`✓ ${t('adminSaveToast')}`);
  };
}

async function refreshAdminAudioZone(slotLang, book, chapter) {
  const inputEl = document.getElementById(slotLang === 'uz' ? 'adminAudioFileUz' : 'adminAudioFileRu');
  const statusEl = document.getElementById(slotLang === 'uz' ? 'adminAudioStatusUz' : 'adminAudioStatusRu');
  const zoneEl = document.getElementById(slotLang === 'uz' ? 'adminAudioZoneUz' : 'adminAudioZoneRu');
  const delBtn = document.getElementById(slotLang === 'uz' ? 'adminAudioDelUz' : 'adminAudioDelRu');
  if (!inputEl) return;

  const isBi = book.languageMode === 'bilingual';
  const curKey = isBi ? (chapter.audioFileKey && chapter.audioFileKey[slotLang]) : (typeof chapter.audioFileKey === 'string' ? chapter.audioFileKey : '');
  const existing = curKey ? await AudioVault.getAudioEntry(curKey) : null;
  if (existing) {
    zoneEl.classList.add('has-audio');
    statusEl.textContent = `✅ ${existing.name} (${(existing.size / 1024 / 1024).toFixed(2)} MB)`;
    delBtn.style.display = 'inline-flex';
  } else {
    zoneEl.classList.remove('has-audio');
    statusEl.textContent = 'No audio uploaded (uses URL or TTS)';
    delBtn.style.display = 'none';
  }

  inputEl.onchange = async (ev) => {
    const file = ev.target.files[0]; if (!file) return;
    const key = `audio_${book.id}_ch${chapter.id}_${slotLang}`;
    await AudioVault.saveAudioFile(key, file);
    const allB = getBooksLibrary();
    const tb = allB.find(b => b.id === book.id), tc = tb.chapters.find(c => c.id === chapter.id);
    if (isBi) { if (typeof tc.audioFileKey !== 'object' || !tc.audioFileKey) tc.audioFileKey = { uz: '', ru: '' }; tc.audioFileKey[slotLang] = key; chapter.audioFileKey = tc.audioFileKey; }
    else { tc.audioFileKey = key; chapter.audioFileKey = key; }
    saveBooksLibrary(allB);
    await refreshAdminAudioZone(slotLang, book, chapter);
    showAdminToast(`🎵 Uploaded: ${file.name}`);
  };

  delBtn.onclick = async () => {
    if (curKey) await AudioVault.deleteAudioFile(curKey);
    const allB = getBooksLibrary();
    const tb = allB.find(b => b.id === book.id), tc = tb.chapters.find(c => c.id === chapter.id);
    if (isBi && tc.audioFileKey) { tc.audioFileKey[slotLang] = ''; chapter.audioFileKey[slotLang] = ''; }
    else { tc.audioFileKey = ''; chapter.audioFileKey = ''; }
    saveBooksLibrary(allB);
    await refreshAdminAudioZone(slotLang, book, chapter);
  };
}

function renderAdminQuestionsList(book, chapter, booksRef) {
  const c = document.getElementById('adminQuestionsContainer');
  if (!c) return;
  document.getElementById('adminQuestionCountBadge').textContent = `${chapter.questions.length} Q`;
  c.innerHTML = '';
  chapter.questions.forEach((qObj, idx) => {
    const box = document.createElement('div');
    box.className = 'admin-question-box';
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong>#${idx + 1}. ${escapeAttr(resolveBookText(qObj.q, book))}</strong>
        <button type="button" class="btn btn-danger" data-del="${idx}" style="padding:0.2rem 0.55rem;font-size:0.75rem;">🗑</button>
      </div>`;
    box.querySelector('[data-del]').onclick = () => { chapter.questions.splice(idx, 1); saveBooksLibrary(booksRef); renderAdminQuestionsList(book, chapter, booksRef); };
    c.appendChild(box);
  });
}

function showAdminToast(msg) {
  const toast = document.getElementById('adminSaveStatusMsg');
  if (!toast) return;
  toast.textContent = msg; toast.style.display = 'inline-block';
  setTimeout(() => { toast.style.display = 'none'; }, 3000);
}

function escapeAttr(str) {
  return String(str || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/* ==========================================================================
   12. FUTURISTIC CYBER-RETICLE CURSOR & DYNAMIC SCROLL-REVEAL OBSERVER
   ========================================================================== */
function initCyberReticleCursor() {
  if (!window.matchMedia || !window.matchMedia('(pointer: fine)').matches) return;
  if (document.getElementById('cyberReticle')) return;

  const reticle = document.createElement('div');
  reticle.id = 'cyberReticle';
  reticle.className = 'cyber-reticle';
  reticle.innerHTML = `
    <span class="cyber-reticle-frame" aria-hidden="true"></span>
    <span class="cyber-reticle-crosshair" aria-hidden="true"></span>
    <span class="cyber-reticle-diamond" aria-hidden="true"></span>
  `;
  document.body.appendChild(reticle);

  let targetX = -100, targetY = -100;
  let curX = -100, curY = -100;
  let visible = false;
  let rafActive = false;

  const interactiveSelector = 'a, button, input, select, textarea, .book-card, .topic-item, .option-btn, .inprogress-book-pill';

  function loop() {
    if (isLiteAnim()) {
      rafActive = false;
      return;
    }
    curX += (targetX - curX) * 0.24;
    curY += (targetY - curY) * 0.24;
    reticle.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;

    if (Math.abs(targetX - curX) > 0.2 || Math.abs(targetY - curY) > 0.2) {
      requestAnimationFrame(loop);
    } else {
      rafActive = false;
    }
  }

  window.addEventListener('mousemove', (e) => {
    if (isLiteAnim()) return;
    targetX = e.clientX;
    targetY = e.clientY;
    if (!visible) {
      visible = true;
      curX = targetX;
      curY = targetY;
      reticle.style.opacity = '1';
    }
    const overInteractive = e.target && e.target.closest && e.target.closest(interactiveSelector);
    reticle.classList.toggle('is-hovering', !!overInteractive);
    if (!rafActive) {
      rafActive = true;
      requestAnimationFrame(loop);
    }
  }, { passive: true });

  window.addEventListener('mousedown', () => {
    if (!isLiteAnim()) reticle.classList.add('is-clicking');
  }, { passive: true });

  window.addEventListener('mouseup', () => reticle.classList.remove('is-clicking'), { passive: true });
  document.addEventListener('mouseleave', () => {
    visible = false;
    reticle.style.opacity = '0';
  });
}

let scrollRevealObserver = null;
function observeScrollReveals(root = document) {
  const targets = root.querySelectorAll(
    '.library-card-shell, .book-card, .reader-card, .scale-reference-card, .final-report-card, .topic-item, .review-question-card, .chapter-builder-card, .kpi-box, .admin-question-box'
  );
  if (!targets.length) return;

  if (isLiteAnim() || !('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('reveal-on-scroll', 'is-visible'));
    return;
  }

  if (!scrollRevealObserver) {
    scrollRevealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });
  }

  targets.forEach((el, idx) => {
    if (el.classList.contains('is-visible')) return;
    el.classList.add('reveal-on-scroll');
    el.style.setProperty('--reveal-delay', `${Math.min(idx % 6, 5) * 45}ms`);
    scrollRevealObserver.observe(el);
  });
}

/* ==========================================================================
   13. GLOBAL BOOTSTRAP
   ========================================================================== */
function renderAll() {
  renderSharedHeader();
  if (document.getElementById('topicListContainer')) renderIndexPage();
  if (document.getElementById('myBooksInProgressGrid') || document.getElementById('myBooksCompletedGrid')) renderMyBooksPage();
  if (document.getElementById('uploadAuthGate')) renderUploadPage();
  if (document.getElementById('singleQuestionStage') && examSession.active) renderSingleQuestion();
  if (document.getElementById('reviewQuestionsList')) renderReviewPage();
  if (document.getElementById('adminLoginSection')) renderAdminPage();
  observeScrollReveals();
}

document.addEventListener('DOMContentLoaded', () => {
  applyTheme(getTheme()); // Defaults to Dark Purple!
  setLiteAnim(isLiteAnim());
  document.documentElement.lang = getLang();
  applyAuthBodyClass();
  ensureModalsInjected();
  initCyberReticleCursor();

  const settingsBtn = document.getElementById('openSettingsBtn');
  if (settingsBtn) settingsBtn.addEventListener('click', openSettingsModal);

  renderSharedHeader();
  if (document.getElementById('topicListContainer')) renderIndexPage();
  if (document.getElementById('myBooksInProgressGrid') || document.getElementById('myBooksCompletedGrid')) renderMyBooksPage();
  if (document.getElementById('uploadAuthGate')) renderUploadPage();
  if (document.getElementById('singleQuestionStage')) initTestPage();
  if (document.getElementById('reviewQuestionsList')) renderReviewPage();
  if (document.getElementById('adminLoginSection')) renderAdminPage();
  observeScrollReveals();
});
