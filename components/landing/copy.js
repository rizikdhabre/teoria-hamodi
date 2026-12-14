import { useLanguage } from '@/app/context/LanguageContext';

// Keep the time range in reading order even inside an RTL sentence.
export function hoursText(value) {
  return value.replace(
    /\d{1,2}:\d{2}\s*[-–—]\s*\d{1,2}:\d{2}/gu,
    '\u2066$&\u2069'
  );
}

// Line breaks are deliberate. Animate whole lines so Arabic letters stay joined.
export const copy = {
  AR: {
    courses: 'الدورات',
    all: 'كل الدورات',
    start: 'ابدأ التعلّم',
    scroll: 'مرّر للاستكشاف',
    theme: 'تغيير المظهر',
    menu: 'القائمة',
    scenes: [
      [
        'طريقك إلى',
        'الرخصة',
        'تعلّم التؤوريا مع حمودي من خلال دروس مبسّطة وأسئلة تدريبية تحضّرك للامتحان.',
      ],
      [
        'على عجلتين',
        'بثقة',
        'تعرّف على إشارات الطريق وقواعد التجاوز، وتدرّب على أسئلة رخصة الدراجة النارية.',
      ],
      [
        'من الطريق',
        'إلى البحر',
        'تعلّم قواعد الملاحة وإشارات البحر، واستعدّ لامتحان رخصة القارب.',
      ],
    ],
  },
  HE: {
    courses: 'קורסים',
    all: 'כל הקורסים',
    start: 'התחילו ללמוד',
    scroll: 'גללו להמשך',
    theme: 'שינוי ערכת נושא',
    menu: 'תפריט',
    scenes: [
      [
        'הדרך שלך',
        'לרישיון',
        'לומדים תיאוריה עם חמודי בשיעורים קצרים ומתרגלים שאלות לקראת המבחן בקצב שלך.',
      ],
      [
        'ביטחון על',
        'שני גלגלים',
        'מכירים את התמרורים, לומדים מתי מותר לעקוף ומתרגלים שאלות למבחן התיאוריה לאופנוע.',
      ],
      [
        'מהכביש',
        'אל הים',
        'לומדים לזהות סימנים בים, מכירים את כללי השיט ומתכוננים למבחן לרישיון סירת מנוע.',
      ],
    ],
  },
  EN: {
    courses: 'Courses',
    all: 'All courses',
    start: 'Start learning',
    scroll: 'Scroll to explore',
    theme: 'Switch theme',
    menu: 'Menu',
    scenes: [
      [
        'Your road to',
        'a license',
        'Learn driving theory with Hamodi. Work through short lessons and practice exam questions at your own pace.',
      ],
      [
        'Think on',
        'two wheels',
        'Read the road, learn when to pass and practice for your motorcycle theory test.',
      ],
      [
        'From road',
        'to open sea',
        'Learn to read navigation marks and apply the rules of the water before your motorboat exam.',
      ],
    ],
  },
};

// Keep the first paint in the chosen language while the existing translation
// service loads. A translated response always takes precedence.
const fallback = {
  'עצירת התנועה': ['إيقاف الحركة مؤقتًا', 'Pause motion'],
  'הפעלת התנועה': ['تشغيل الحركة', 'Play motion'],
  'הקורס הבא': ['الدورة التالية', 'Next course'],
  'הקורס הקודם': ['الدورة السابقة', 'Previous course'],
  'יצירת קשר': ['تواصل معنا', 'Contact us'],
  'נשמח לענות על כל שאלה וללוות אתכם בדרך להצלחה': [
    'نسعد بالإجابة عن أسئلتك ومرافقتك في طريقك نحو النجاح.',
    'We’re here to answer your questions and help you prepare.',
  ],
  ישראל: ['إسرائيل', 'Israel'],
  'ראשון–שישי | 08:00–20:00': [
    'الأحد–الجمعة | 08:00–20:00',
    'Sunday–Friday | 08:00–20:00',
  ],
  'רכב פרטי (B)': ['سيارة خاصة (B)', 'Private car (B)'],
  'רכב ציבורי (D)': ['مركبة عمومية (D)', 'Public transport (D)'],
  'אופנוע (A)': ['دراجة نارية (A)', 'Motorcycle (A)'],
  'משאיות (C / C1)': ['شاحنات (C / C1)', 'Trucks (C / C1)'],
  'טרקטור (1)': ['جرار (1)', 'Tractor (1)'],
  'שנות ניסיון מקצועי': ['سنوات من الخبرة', 'Years of experience'],
  'תלמידים שסיימו בהצלחה': [
    'طالب أتمّوا الدورة بنجاح',
    'Students who graduated',
  ],
  'אחוזי הצלחה במבחנים': ['نسبة النجاح في الامتحانات', 'Exam pass rate'],
  'ליווי ותמיכה': ['متابعة ودعم', 'Guidance and support'],
  'בית ספר מקצועי ללימודי תיאוריה ונהיגה': [
    'مدرسة متخصّصة في تعليم التؤوريا والسياقة',
    'Driving and theory school',
  ],
  'אנו מתמחים בהכנה מקיפה למבחני התיאוריה והנהיגה, תוך ליווי אישי,': [
    'نحضّرك لامتحانات التؤوريا والسياقة بمتابعة شخصية،',
    'We prepare you for theory and driving tests with individual guidance,',
  ],
  'שיטות לימוד מתקדמות וניסיון מוכח בהובלת תלמידים להצלחה.': [
    'وأساليب تعليم حديثة وخبرة في مساعدة الطلاب على النجاح.',
    'modern teaching methods and a record of helping students pass.',
  ],
  'מי אנחנו?': ['من نحن؟', 'Who we are'],
  'תיאוריה חמודי הוא מוסד לימוד מוביל בתחום התיאוריה והנהיגה בישראל,': [
    'حمودي تؤوريا مدرسة رائدة في مجال تعليم التؤوريا والسياقة في إسرائيل،',
    'Hamodi Theory is a leading driving and theory school in Israel,',
  ],
  'עם התמחות בהכנה לכל סוגי הרישיונות — מהפרטי ועד המקצועי.': [
    'نحضّرك لجميع أنواع الرخص، من الخاصة إلى المهنية.',
    'offering training for private and professional licenses.',
  ],
  'אנו מאמינים בשילוב בין מקצועיות, יחס אישי ולמידה חכמה, המאפשרים': [
    'نجمع بين الخبرة والاهتمام الشخصي والتعلّم الذكي، حتى يصل',
    'We combine professional teaching, personal attention and focused practice to help',
  ],
  'לכל תלמיד להגיע מוכן, בטוח וממוקד למבחן.': [
    'كل طالب إلى الامتحان مستعدًا وواثقًا ومركّزًا.',
    'each student arrive prepared, confident and focused.',
  ],
  'תלמידים שעברו בהצלחה': [
    'طلاب اجتازوا الامتحان بنجاح',
    'Students who passed',
  ],
  'הצלחה שמדברת בעד עצמה': [
    'نجاح يتحدّث عن نفسه',
    'Results that speak for themselves',
  ],
  'איכות ללא פשרות': ['جودة بلا تنازلات', 'Quality teaching'],
  'חומרי לימוד מעודכנים ותרגול ממוקד': [
    'مواد تعليمية محدّثة وتدريب مركّز',
    'Up-to-date materials and focused practice',
  ],
  'צוות מנוסה': ['فريق متمرّس', 'Experienced team'],
  'מורים מקצועיים עם ניסיון רב': [
    'معلّمون مهنيون بخبرة واسعة',
    'Professional instructors with years of experience',
  ],
  'גמישות מלאה': ['مرونة تامّة', 'Flexible learning'],
  'זמני לימוד נוחים בהתאמה אישית': [
    'أوقات تعلّم تناسب جدولك',
    'Study on your schedule',
  ],
  'סוגי רישיונות': ['أنواع الرخص', 'License types'],
  'ברוך הבא -חמודי תיאוריה': [
    'أهلًا بك في حمودي تؤوريا',
    'Welcome to Hamodi Theory',
  ],
  יציאה: ['تسجيل الخروج', 'Sign out'],
  אודות: ['من نحن', 'About'],
  בית: ['الرئيسية', 'Home'],
  'צור קשר': ['تواصل معنا', 'Contact'],
  'הרשמה/כניסה': ['تسجيل الدخول', 'Sign in'],
  '🚗 רכב ואופנוע': ['السيارات والدراجات النارية', 'Cars and motorcycles'],
  ' אופנוע A': ['دراجة نارية A', 'Motorcycle A'],
  'רכב פרטי B': ['سيارة خاصة B', 'Private car B'],
  '🚚 משאית': ['الشاحنات', 'Trucks'],
  'משאית C1': ['شاحنة C1', 'Truck C1'],
  'משאית C': ['شاحنة C', 'Truck C'],
  '🚌 אוטובוס ו 🚜 טרקטור': ['الحافلات والجرارات', 'Buses and tractors'],
  'אוטובוס D': ['حافلة D', 'Bus D'],
  'טרקטור 1': ['جرار 1', 'Tractor 1'],
  '🌊 רישיונות ים': ['الرخص البحرية', 'Marine licenses'],
  'אופנוע ים': ['دراجة مائية', 'Jet ski'],
  ' סירת מנוע ': ['قارب بمحرك', 'Motorboat'],
  'שיעורים פשוטים וברורים': ['دروس مبسّطة وواضحة', 'Clear, simple lessons'],
  'זמינות 24/7 בכל מכשיר': [
    'متاح على كل الأجهزة على مدار الساعة',
    'Study anytime on any device',
  ],
  'תרגולים עד שתעברו בהצלחה': ['تدرّب حتى تنجح', 'Practice until you pass'],
  'מותאם אישית לכל סוג רישיון': [
    'دروس مخصّصة لكل رخصة',
    'Lessons for each license type',
  ],
  'למד תיאוריה בקלות, במהירות ובכיף 🚗': [
    'تعلّم التؤوريا بسهولة وسرعة ومتعة',
    'Learn theory the easy way',
  ],
  'בחר את סוג הרישיון שלך ותתחיל להתקדם — צעד אחר צעד להצלחה!': [
    'اختر نوع رخصتك وابدأ التعلّم خطوة بخطوة.',
    'Choose your license type to start learning step by step.',
  ],
  'למה ללמוד אצלנו?': ['لماذا تتعلّم معنا؟', 'Why learn with us?'],
  'בחר את הקורס שלך': ['اختر دورتك', 'Choose your course'],
  'התחל עכשיו': ['ابدأ الآن', 'Start now'],
  'תיאוריה חמודי': ['حمودي تؤوريا', 'Hamodi Theory'],
  'תיאוריה חמודי · כל הזכויות שמורות': [
    'حمودي تؤوريا · جميع الحقوق محفوظة',
    'Hamodi Theory · All rights reserved',
  ],
  'הזן סיסמה לקורס': ['أدخل كلمة مرور الدورة', 'Enter the course password'],
  סיסמה: ['كلمة المرور', 'Password'],
  אישור: ['تأكيد', 'Confirm'],
  ביטול: ['إلغاء', 'Cancel'],
  שחזר: ['استعادة', 'Recover'],
  'שחזור סיסמה (מנהל)': [
    'استعادة كلمة المرور (المسؤول)',
    'Password recovery (admin)',
  ],
  'מאמת…': ['جارٍ التحقق…', 'Verifying…'],
  'הסיסמה:': ['كلمة المرور:', 'Password:'],
};

export function useLandingText(translate, enabled = true) {
  const { lang } = useLanguage();
  return (source) => {
    const result = translate(source);
    if (
      enabled &&
      lang !== 'HE' &&
      result === source &&
      Object.hasOwn(fallback, source)
    ) {
      return fallback[source][lang === 'AR' ? 0 : 1];
    }
    return result;
  };
}
