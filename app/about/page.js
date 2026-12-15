'use client';

import Image from 'next/image';
import CinematicPage from '@/components/landing/CinematicPage';
import { hoursText, useLandingText } from '@/components/landing/copy';
import styles from '@/components/landing/School.module.css';
import { useTranslationStrings } from '@/app/context/TranslationContext';
import Link from 'next/link';
import {
  Phone,
  MapPin,
  Clock,
  Award,
  Users,
  ArrowDown,
  ArrowUpRight,
} from 'lucide-react';

const ABOUT_HEBREW_SOURCES = [
  'רכב פרטי (B)',
  'רכב ציבורי (D)',
  'אופנוע (A)',
  'משאיות (C / C1)',
  'טרקטור (1)',
  'אופנוע ים',
  'שנות ניסיון מקצועי',
  'תלמידים שסיימו בהצלחה',
  'אחוזי הצלחה במבחנים',
  'ליווי ותמיכה',
  'תיאוריה חמודי',
  'בית ספר מקצועי ללימודי תיאוריה ונהיגה',
  'אנו מתמחים בהכנה מקיפה למבחני התיאוריה והנהיגה, תוך ליווי אישי,',
  'שיטות לימוד מתקדמות וניסיון מוכח בהובלת תלמידים להצלחה.',
  'מי אנחנו?',
  'תיאוריה חמודי הוא מוסד לימוד מוביל בתחום התיאוריה והנהיגה בישראל,',
  'עם התמחות בהכנה לכל סוגי הרישיונות — מהפרטי ועד המקצועי.',
  'אנו מאמינים בשילוב בין מקצועיות, יחס אישי ולמידה חכמה, המאפשרים',
  'לכל תלמיד להגיע מוכן, בטוח וממוקד למבחן.',
  'תלמידים שעברו בהצלחה',
  'הצלחה שמדברת בעד עצמה',
  'איכות ללא פשרות',
  'חומרי לימוד מעודכנים ותרגול ממוקד',
  'צוות מנוסה',
  'מורים מקצועיים עם ניסיון רב',
  'גמישות מלאה',
  'זמני לימוד נוחים בהתאמה אישית',
  'סוגי רישיונות',
  'יצירת קשר',
  'ישראל',
  'ראשון–שישי | 08:00–20:00',
];

export default function AboutPage() {
  const translate = useTranslationStrings(ABOUT_HEBREW_SOURCES);
  const t = useLandingText(translate);
  const licenseTypes = [
    { id: 'car', photo: '/images/m4-course.webp', label: 'רכב פרטי (B)' },
    { id: 'bus', photo: '/images/course-bus.webp', label: 'רכב ציבורי (D)' },
    { id: 'motorcycle', photo: '/images/course-rider.webp', label: 'אופנוע (A)' },
    { id: 'truck-c1', photo: '/images/course-truck.webp', label: 'משאיות (C / C1)' },
    { id: 'tractor', photo: '/images/course-tractor.webp', label: 'טרקטור (1)' },
    { id: 'jetski', photo: '/images/course-jetski.webp', label: 'אופנוע ים' },
  ];

  const stats = [
    { value: '6+', label: 'שנות ניסיון מקצועי' },
    { value: '5,000+', label: 'תלמידים שסיימו בהצלחה' },
    { value: '99%', label: 'אחוזי הצלחה במבחנים' },
    { value: '24/7', label: 'ליווי ותמיכה' },
  ];

  return (
    <CinematicPage>
      <section data-cover className={styles.cover}>
        <div className={styles.photo}>
          <Image
            src="/images/about-drive.webp"
            alt=""
            fill
            unoptimized
            priority
          />
        </div>
        <div className={styles.lead}>
          <div className={styles.overline}>
            {t('בית ספר מקצועי ללימודי תיאוריה ונהיגה')}
          </div>
          <h1>
            {t('תיאוריה חמודי')}
            <i aria-hidden>.</i>
          </h1>
          <p>
            {t('אנו מתמחים בהכנה מקיפה למבחני התיאוריה והנהיגה, תוך ליווי אישי,')}{' '}
            {t('שיטות לימוד מתקדמות וניסיון מוכח בהובלת תלמידים להצלחה.')}
          </p>
          <a className={styles.action} href="#school">
            {t('מי אנחנו?')}
            <ArrowDown size={20} aria-hidden />
          </a>
        </div>
        <dl className={styles.stats} aria-label={t('תלמידים שעברו בהצלחה')}>
          {stats.map((stat, i) => (
            <div key={stat.label} style={{ '--order': i }}>
              <dt>{t(stat.label)}</dt>
              <dd dir="ltr">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="school" className={styles.story}>
        <div>
          <div className={styles.overline}>{t('מי אנחנו?')}</div>
          <h2>{t('הצלחה שמדברת בעד עצמה')}</h2>
          <p>
            {t('תיאוריה חמודי הוא מוסד לימוד מוביל בתחום התיאוריה והנהיגה בישראל,')}{' '}
            {t('עם התמחות בהכנה לכל סוגי הרישיונות — מהפרטי ועד המקצועי.')}
          </p>
          <p>
            {t('אנו מאמינים בשילוב בין מקצועיות, יחס אישי ולמידה חכמה, המאפשרים')}{' '}
            {t('לכל תלמיד להגיע מוכן, בטוח וממוקד למבחן.')}
          </p>
        </div>
        <ul>
          <li>
            <Award aria-hidden />
            <div>
              <h3>{t('איכות ללא פשרות')}</h3>
              <p>{t('חומרי לימוד מעודכנים ותרגול ממוקד')}</p>
            </div>
          </li>
          <li>
            <Users aria-hidden />
            <div>
              <h3>{t('צוות מנוסה')}</h3>
              <p>{t('מורים מקצועיים עם ניסיון רב')}</p>
            </div>
          </li>
          <li>
            <Clock aria-hidden />
            <div>
              <h3>{t('גמישות מלאה')}</h3>
              <p>{t('זמני לימוד נוחים בהתאמה אישית')}</p>
            </div>
          </li>
        </ul>
      </section>

      <section className={styles.licenses}>
        <h2>{t('סוגי רישיונות')}</h2>
        <div className={styles.gallery}>
          {licenseTypes.map((item) => (
            <Link key={item.id} href={`/#${item.id}`}>
              <Image src={item.photo} alt="" fill unoptimized />
              <span>{t(item.label)}</span>
              <ArrowUpRight aria-hidden />
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.outro}>
        <Link href="/contactUs" className={styles.action}>
          {t('יצירת קשר')} <ArrowUpRight size={20} aria-hidden />
        </Link>
        <a className={styles.number} href="tel:054-969-6666" dir="ltr">
          <Phone size={24} aria-hidden /> 054-969-6666
        </a>
        <div className={styles.info}>
          <span>
            <MapPin size={17} aria-hidden />
            {t('ישראל')}
          </span>
          <span>
            <Clock size={17} aria-hidden />
            {hoursText(t('ראשון–שישי | 08:00–20:00'))}
          </span>
        </div>
      </section>
    </CinematicPage>
  );
}
