import { getBook } from './books';
import { getEdition } from './editions';
import { getChapterContent } from './fixtures';
import type { Locale } from '../../i18n/config';

export interface DailyWordSeed {
  id: string;
  word: Partial<Record<Locale, string>> & {
    en: string;
    te: string;
    ar: string;
  };
  reflectionFocus: Partial<Record<Locale, string>> & {
    en: string;
    te: string;
    ar: string;
  };
  bookId: 'GEN' | 'JHN' | 'PSA';
  chapterNumber: number;
  verseNumber: number;
}

export interface ResolvedDailyWord {
  id: string;
  word: string;
  reflectionFocus: string;
  bookId: string;
  bookName: string;
  chapterNumber: number;
  verseNumber: number;
  verseText: string;
  reference: string;
  editionId: string;
  editionName: string;
  editionCode: string;
  licenseLabel: string;
  dayIndex: number;
}

/**
 * 31 Daily Words anchored 100% verbatim to approved public-domain / CC BY-SA 4.0
 * fixtures (WEB, IRV Telugu, AR-SVD). Never AI-generated Scripture.
 */
export const DAILY_WORDS: DailyWordSeed[] = [
  {
    id: 'creation',
    word: { en: 'Creation', te: 'సృష్టి', ar: 'الخَلْق' },
    reflectionFocus: {
      en: 'Every new dawn rests in the Maker’s hands.',
      te: 'ప్రతి ఉదయము సృష్టికర్త చేతులలోనే ఉన్నది.',
      ar: 'كل فجر جديد يستريح في يدي الخالق.',
    },
    bookId: 'GEN',
    chapterNumber: 1,
    verseNumber: 1,
  },
  {
    id: 'light',
    word: { en: 'Light', te: 'వెలుగు', ar: 'النُّور' },
    reflectionFocus: {
      en: 'God speaks clarity into confusion and darkness.',
      te: 'చీకటిలో దేవుడు స్పష్టతను, వెలుగును కలుగజేయును.',
      ar: 'يتكلم الله بالنور فيبدّد الظلمة والحيرة.',
    },
    bookId: 'JHN',
    chapterNumber: 1,
    verseNumber: 5,
  },
  {
    id: 'shepherd',
    word: { en: 'Shepherd', te: 'కాపరి', ar: 'الرَّاعِي' },
    reflectionFocus: {
      en: 'Steadfast care removes the fear of lacking.',
      te: 'నమ్మకమైన కాపుదల మన కొరతలన్నిటిని తీర్చును.',
      ar: 'رعاية الرب الأمينة تنفي الخوف والعوز.',
    },
    bookId: 'PSA',
    chapterNumber: 23,
    verseNumber: 1,
  },
  {
    id: 'the-word',
    word: { en: 'The Word', te: 'వాక్యము', ar: 'الكَلِمَة' },
    reflectionFocus: {
      en: 'Before history began, the eternal Word already was.',
      te: 'సృష్టి ఆరంభమునకు ముందే నిత్యవాక్యము ఉండెను.',
      ar: 'قبل بدء الزمان كان الكلمة الأزليّ كائناً.',
    },
    bookId: 'JHN',
    chapterNumber: 1,
    verseNumber: 1,
  },
  {
    id: 'still-waters',
    word: { en: 'Still Waters', te: 'శాంతికరమైన జలములు', ar: 'مِياهُ الرَّاحَة' },
    reflectionFocus: {
      en: 'Rest is where the soul remembers who leads it.',
      te: 'ప్రశాంతతలో ఆత్మ తన నడిపించువానిని గుర్తెరుగును.',
      ar: 'في السكون تتذكر النفس من يقود خطاها.',
    },
    bookId: 'PSA',
    chapterNumber: 23,
    verseNumber: 2,
  },
  {
    id: 'grace',
    word: { en: 'Grace', te: 'కృప', ar: 'النِّعْمَة' },
    reflectionFocus: {
      en: 'Abundance poured out without exhaustion.',
      te: 'తరగని సంపూర్ణత నుండి కృపపై కృప అనుగ్రహించబడును.',
      ar: 'فيض عطاءٍ متجدد لا ينضب أبداً.',
    },
    bookId: 'JHN',
    chapterNumber: 1,
    verseNumber: 16,
  },
  {
    id: 'love',
    word: { en: 'Love', te: 'ప్రేమ', ar: 'المَحَبَّة' },
    reflectionFocus: {
      en: 'Giving for the life of the whole world.',
      te: 'లోకమునకు నిత్యజీవమిచ్చు అపారమైన ప్రేమ.',
      ar: 'محبة باذلة لأجل حياة العالم كله.',
    },
    bookId: 'JHN',
    chapterNumber: 3,
    verseNumber: 16,
  },
  {
    id: 'spirit',
    word: { en: 'Spirit', te: 'ఆత్మ', ar: 'الرُّوح' },
    reflectionFocus: {
      en: 'The Spirit hovers gently over unformed places.',
      te: 'నిరాకారమైన స్థలములపై దేవుని ఆత్మ అల్లాడుచున్నది.',
      ar: 'روح الله يرفّ برفق على المواضع الخاوية.',
    },
    bookId: 'GEN',
    chapterNumber: 1,
    verseNumber: 2,
  },
  {
    id: 'restoration',
    word: { en: 'Restoration', te: 'సేదదీర్పు', ar: 'الرَّدّ والتَّجْدِيد' },
    reflectionFocus: {
      en: 'Renewal along faithful paths.',
      te: 'నీతిమార్గములలో ప్రాణమునకు సేదదీర్పు కలుగును.',
      ar: 'يردّ النفس ويهديها إلى سبل البر.',
    },
    bookId: 'PSA',
    chapterNumber: 23,
    verseNumber: 3,
  },
  {
    id: 'life',
    word: { en: 'Life', te: 'జీవము', ar: 'الحَيَاة' },
    reflectionFocus: {
      en: 'True vitality becomes light for all humanity.',
      te: 'ఆయనలోని జీవమే మనుష్యులకు నిజమైన వెలుగు.',
      ar: 'في الكلمة حياةٌ تفيض نوراً للإنسان.',
    },
    bookId: 'JHN',
    chapterNumber: 1,
    verseNumber: 4,
  },
  {
    id: 'daybreak',
    word: { en: 'Daybreak', te: 'వెలుగు పలుకు', ar: 'الفَجْر' },
    reflectionFocus: {
      en: 'Spoken light marks the beginning of every good work.',
      te: 'ఒక్క మాటతో నూతన వెలుగు ఉదయించును.',
      ar: 'بكلمة الله يبزغ النور في قلب الظلمة.',
    },
    bookId: 'GEN',
    chapterNumber: 1,
    verseNumber: 3,
  },
  {
    id: 'courage',
    word: { en: 'Presence', te: 'తోడు', ar: 'المَعِيَّة' },
    reflectionFocus: {
      en: 'Even through shadow, companionship conquers dread.',
      te: 'గాఢాంధకారపు లోయలోనైనను తోడుండు నమ్మకము.',
      ar: 'في وادي الظلال لا خوف لأنك معي.',
    },
    bookId: 'PSA',
    chapterNumber: 23,
    verseNumber: 4,
  },
  {
    id: 'truth',
    word: { en: 'Truth', te: 'సత్యము', ar: 'الحَقّ' },
    reflectionFocus: {
      en: 'Grace and truth walk together, never apart.',
      te: 'కృపయు సత్యమును ఎల్లప్పుడు కలిసి నడుచును.',
      ar: 'النعمة والحق يتلاقيان معاً في المسيح.',
    },
    bookId: 'JHN',
    chapterNumber: 1,
    verseNumber: 17,
  },
  {
    id: 'image',
    word: { en: 'Image', te: 'స్వరూపము', ar: 'الصُّورَة' },
    reflectionFocus: {
      en: 'Every human life bears the Creator’s stamp of dignity.',
      te: 'ప్రతి మానవ జీవితము దేవుని స్వరూపమును ధరించినది.',
      ar: 'كل إنسان يحمل كرامة صورة الله.',
    },
    bookId: 'GEN',
    chapterNumber: 1,
    verseNumber: 27,
  },
  {
    id: 'renewal',
    word: { en: 'Renewal', te: 'నూతన జన్మ', ar: 'التَّجَدُّد' },
    reflectionFocus: {
      en: 'Seeing the kingdom begins with an awakened heart.',
      te: 'నూతన హృదయముతో దేవుని రాజ్యమును చూచుట.',
      ar: 'رؤية الملكوت تبدأ بولادة جديدة من فوق.',
    },
    bookId: 'JHN',
    chapterNumber: 3,
    verseNumber: 3,
  },
  {
    id: 'abundance',
    word: { en: 'Abundance', te: 'సమృద్ధి', ar: 'الغِنَى والكَثْرَة' },
    reflectionFocus: {
      en: 'An overflowing cup even amid adversity.',
      te: 'కష్టముల మధ్యలోనైనను పొర్లుచున్న ఆశీర్వాద పాత్ర.',
      ar: 'كأسٌ ريا ومائدة مهيأة وسط الصعاب.',
    },
    bookId: 'PSA',
    chapterNumber: 23,
    verseNumber: 5,
  },
  {
    id: 'dwelling',
    word: { en: 'Dwelling', te: 'నివాసము', ar: 'السُّكْنَى' },
    reflectionFocus: {
      en: 'Grace steps directly into our neighborhood.',
      te: 'కృపాసత్యసంపూర్ణుడుగా మన మధ్య నివసించుట.',
      ar: 'حَلَّ بيننا مملوءاً نعمةً وحقاً.',
    },
    bookId: 'JHN',
    chapterNumber: 1,
    verseNumber: 14,
  },
  {
    id: 'goodness',
    word: { en: 'Goodness', te: 'కృపాక్షేమము', ar: 'الخَيْر والرَّحْمَة' },
    reflectionFocus: {
      en: 'Mercy follows quietly through every season.',
      te: 'బ్రదుకు దినములన్నియు కృపాక్షేమములు వెంటవచ్చును.',
      ar: 'الخير والرحمة يتبعاننا كل أيام الحياة.',
    },
    bookId: 'PSA',
    chapterNumber: 23,
    verseNumber: 6,
  },
  {
    id: 'salvation',
    word: { en: 'Mercy', te: 'రక్షణ', ar: 'الخَلاص' },
    reflectionFocus: {
      en: 'Sent not to condemn, but to rescue and heal.',
      te: 'తీర్పు తీర్చుటకు కాదు, లోకమును రక్షించుటకే.',
      ar: 'لَمْ يُرسَل ليدين العالم بل ليخلص به العالم.',
    },
    bookId: 'JHN',
    chapterNumber: 3,
    verseNumber: 17,
  },
  {
    id: 'very-good',
    word: { en: 'Wholeness', te: 'మిక్కిలి మంచిది', ar: 'حَسَنٌ جِدّاً' },
    reflectionFocus: {
      en: 'Pause and behold beauty across all that was made.',
      te: 'దేవుడు చేసినదంతయు మిక్కిలి మంచిదిగా ఉన్నది.',
      ar: 'كل ما صنعه الله كان حسناً جداً.',
    },
    bookId: 'GEN',
    chapterNumber: 1,
    verseNumber: 31,
  },
  {
    id: 'belonging',
    word: { en: 'Belonging', te: 'దత్తపుత్రత్వము', ar: 'البُنُوَّة' },
    reflectionFocus: {
      en: 'Welcomed into God’s own household by trust.',
      te: 'విశ్వాసముద్వారా దేవుని పిల్లలగు అధికారము.',
      ar: 'أعطانا سلطاناً أن نصير أولاد الله.',
    },
    bookId: 'JHN',
    chapterNumber: 1,
    verseNumber: 12,
  },
  {
    id: 'heaven-order',
    word: { en: 'Wonder', te: 'జ్యోతులు', ar: 'الأنْوَار السَّمَاوِيَّة' },
    reflectionFocus: {
      en: 'Sun, moon, and stars mark rhythm and time.',
      te: 'పగటిని రాత్రిని ఏలుటకు మహత్తరమైన జ్యోతులు.',
      ar: 'أكبر وأصغر النجوم تشهد لنظام الخالق.',
    },
    bookId: 'GEN',
    chapterNumber: 1,
    verseNumber: 16,
  },
  {
    id: 'wind',
    word: { en: 'Breath', te: 'గాలి', ar: 'الرِّيح والرُّوح' },
    reflectionFocus: {
      en: 'Unseen movement leaves unmistakable life in its wake.',
      te: 'కనబడని ఆత్మ శక్తి నూతన జీవమును తెచ్చును.',
      ar: 'الروح يهب حيث يشاء ويهب حياةً جديدة.',
    },
    bookId: 'JHN',
    chapterNumber: 3,
    verseNumber: 8,
  },
  {
    id: 'true-light',
    word: { en: 'Illumination', te: 'నిజమైన వెలుగు', ar: 'النُّور الحَقِيقِيّ' },
    reflectionFocus: {
      en: 'A light large enough to reach every person.',
      te: 'ప్రతి మనుష్యుని వెలిగించు నిజమైన వెలుగు.',
      ar: 'النور الحقيقي الذي ينير كل إنسان.',
    },
    bookId: 'JHN',
    chapterNumber: 1,
    verseNumber: 9,
  },
  {
    id: 'discernment',
    word: { en: 'Discernment', te: 'వివేచన', ar: 'التَّمْيِيز' },
    reflectionFocus: {
      en: 'Light and darkness are meant to remain distinct.',
      te: 'వెలుగును చీకటిని దేవుడు స్పష్టముగా వేరుపరచెను.',
      ar: 'فصل الله بين النور والظلمة ورأى أنه حسن.',
    },
    bookId: 'GEN',
    chapterNumber: 1,
    verseNumber: 4,
  },
  {
    id: 'faith',
    word: { en: 'Trust', te: 'విశ్వాసము', ar: 'الإيمَان' },
    reflectionFocus: {
      en: 'Holding fast to the promise of enduring life.',
      te: 'నశింపక నిత్యజీవము పొందు నమ్మకము.',
      ar: 'كل من يؤمن به تكون له الحياة الأبدية.',
    },
    bookId: 'JHN',
    chapterNumber: 3,
    verseNumber: 15,
  },
  {
    id: 'blessing',
    word: { en: 'Blessing', te: 'ఆశీర్వాదము', ar: 'البَرَكَة' },
    reflectionFocus: {
      en: 'Fruitfulness and stewardship entrusted together.',
      te: 'ఫలించి అభివృద్ధిపొందు దివ్యమైన ఆశీర్వాదము.',
      ar: 'بركة الإثمار ورعاية الأرض بإخلاص.',
    },
    bookId: 'GEN',
    chapterNumber: 1,
    verseNumber: 28,
  },
  {
    id: 'craft',
    word: { en: 'Origin', te: 'మూలకారణము', ar: 'المَصْدَر' },
    reflectionFocus: {
      en: 'Nothing created stands outside the Maker’s care.',
      te: 'సమస్తమును ఆయన మూలముగా కలిగెను.',
      ar: 'كل شيء به كان وبغيره لم يكن شيء.',
    },
    bookId: 'JHN',
    chapterNumber: 1,
    verseNumber: 3,
  },
  {
    id: 'integrity',
    word: { en: 'Integrity', te: 'సత్యవర్తన', ar: 'سُلُوك الحَقّ' },
    reflectionFocus: {
      en: 'Walking openly toward the light with a clear heart.',
      te: 'సత్యవర్తనముతో వెలుగునొద్దకు నడుచుకొనుట.',
      ar: 'من يفعل الحق يقبل إلى النور.',
    },
    bookId: 'JHN',
    chapterNumber: 3,
    verseNumber: 21,
  },
  {
    id: 'stewardship',
    word: { en: 'Calling', te: 'పిలుపు', ar: 'الدَّعْوَة' },
    reflectionFocus: {
      en: 'Created to reflect wisdom and care throughout earth.',
      te: 'దేవుని పోలికె చొప్పున సృష్టించబడిన బాధ్యత.',
      ar: 'خُلق الإنسان على شبه الله لحكمة ورعاية.',
    },
    bookId: 'GEN',
    chapterNumber: 1,
    verseNumber: 26,
  },
  {
    id: 'new-day',
    word: { en: 'Rhythm', te: 'దినక్రమము', ar: 'إيقَاع الأيَّام' },
    reflectionFocus: {
      en: 'Evening and morning teach a peaceful measure of time.',
      te: 'అస్తమయమును ఉదయమును ప్రశాంతమైన దినక్రమమును నేర్పును.',
      ar: 'المساء والصباح يعلماننا سكينة الوقت.',
    },
    bookId: 'GEN',
    chapterNumber: 1,
    verseNumber: 5,
  },
];

/**
 * Computes a deterministic daily index based on the local calendar date (YYYY-MM-DD)
 * so every day cleanly displays a new Word & Scripture verse, and stays consistent
 * for the whole day across refreshes.
 */
export function getDaySlotIndex(date: Date): number {
  const utcMidnight = Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );
  const daysSinceEpoch = Math.floor(utcMidnight / 86_400_000);
  const idx =
    ((daysSinceEpoch % DAILY_WORDS.length) + DAILY_WORDS.length) %
    DAILY_WORDS.length;
  return idx;
}

/**
 * Returns the default open Bible edition ID matching the selected UI locale.
 */
export function getLocaleDefaultEditionId(locale: Locale): string {
  if (locale === 'te') return 'tel-irv';
  if (locale === 'hi') return 'hin-irv';
  if (locale === 'ar') return 'ara-svd';
  return 'eng-web';
}

/**
 * Resolves the Daily Word for a given date, locale, and optional user edition ID,
 * sourcing the verse text strictly verbatim from verified fixture editions.
 */
export function getDailyWord(
  date: Date,
  locale: Locale = 'en',
  preferredEditionId?: string,
): ResolvedDailyWord {
  const dayIndex = getDaySlotIndex(date);
  const seed = DAILY_WORDS[dayIndex] ?? DAILY_WORDS[0]!;

  const fallbackEdition = getLocaleDefaultEditionId(locale);
  const preferred = preferredEditionId ? getEdition(preferredEditionId) : null;
  const editionMatchesLocale =
    preferred &&
    (preferred.language === locale ||
      (!['en', 'te', 'hi', 'ar'].includes(locale) &&
        preferred.language === 'en'));
  const targetEditionId =
    preferred && editionMatchesLocale ? preferred.id : fallbackEdition;

  const edition = getEdition(targetEditionId);
  const chapter = getChapterContent(
    seed.bookId,
    seed.chapterNumber,
    edition.id,
  );
  const book = getBook(seed.bookId);

  const verse =
    chapter.verses.find((v) => v.verseNumber === seed.verseNumber) ||
    chapter.verses[0];

  const bookName = book.names[locale] || book.names.en;
  const verseText = verse?.text ?? '';
  const reference = `${bookName} ${seed.chapterNumber}:${seed.verseNumber}`;

  return {
    id: seed.id,
    word: seed.word[locale] || seed.word.en,
    reflectionFocus: seed.reflectionFocus[locale] || seed.reflectionFocus.en,
    bookId: seed.bookId,
    bookName,
    chapterNumber: seed.chapterNumber,
    verseNumber: seed.verseNumber,
    verseText,
    reference,
    editionId: edition.id,
    editionName: edition.name,
    editionCode: edition.code,
    licenseLabel: edition.licenseLabel,
    dayIndex,
  };
}
