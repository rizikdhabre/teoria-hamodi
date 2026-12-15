'use client';
import { BookOpen, Clock3, ListChecks, Target } from 'lucide-react';
import CinematicPage from './landing/CinematicPage';
import CourseShowcase from './landing/CourseShowcase';
import Journey from './landing/Journey';
import { useLandingText } from './landing/copy';
import styles from './landing/Landing.module.css';
import { useState, useEffect, useTransition } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import axios from 'axios';
import { useLanguage } from '@/app/context/LanguageContext';
import { useTranslationStrings } from '@/app/context/TranslationContext';
import { SEA_COURSE_TYPES } from '@/lib/courseTypes.mjs';
import { loginHref } from '@/lib/loginHref.mjs';

const DASHBOARD_HEBREW_SOURCES = [
  'יש להזין  PIN',
  'שגיאת שרת, נסה שוב',
  'שגיאה בשרת, נסה שוב מאוחר יותר',
  '🚗 רכב ואופנוע',
  ' אופנוע A',
  'רכב פרטי B',
  '🚚 משאית',
  'משאית C1',
  'משאית C',
  '🚌 אוטובוס ו 🚜 טרקטור',
  'אוטובוס D',
  'טרקטור 1',
  '🌊 רישיונות ים',
  'אופנוע ים',
  ' סירת מנוע ',
  'שיעורים פשוטים וברורים',
  'זמינות 24/7 בכל מכשיר',
  'תרגולים עד שתעברו בהצלחה',
  'מותאם אישית לכל סוג רישיון',
  'למד תיאוריה בקלות, במהירות ובכיף 🚗',
  'בחר את סוג הרישיון שלך ותתחיל להתקדם — צעד אחר צעד להצלחה!',
  'למה ללמוד אצלנו?',
  'בחר את הקורס שלך',
  'התחל עכשיו',
  'תיאוריה חמודי',
  'הזן סיסמה לקורס',
  'סיסמה',
  'אישור',
  'ביטול',
  'שחזר',
  'שחזור סיסמה (מנהל)',
  'מאמת…',
  'הסיסמה:',
];

const hasHebrew = (value) => /[\u0590-\u05FF]/.test(value);

// Retain the original translation keys but use the same icon style throughout.
const groupLabel = (text) =>
  text
    .replace(/[🚗🚚🚌🚜🌊]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();

export default function HomePage() {
  const { status } = useSession();
  const { dir } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [openingCourse, navigate] = useTransition();
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pendingLink, setPendingLink] = useState(null);
  const [showRecoveryModal, setShowRecoveryModal] = useState(false);
  const [recoveryPin, setRecoveryPin] = useState('');
  const [recoveryError, setRecoveryError] = useState('');
  const [recoveryLoading, setRecoveryLoading] = useState(false);
  const [recoveredPassword, setRecoveredPassword] = useState('');
  const translate = useTranslationStrings([
    ...DASHBOARD_HEBREW_SOURCES,
    ...[error, recoveryError].filter(hasHebrew),
  ]);
  const t = useLandingText(translate);

  const openPasswordModal = (courseLink) => {
    setPendingLink(courseLink);
    setPassword('');
    setError('');
    setShowPasswordModal(true);
  };

  const handleCourses = (course) => {
    if (!course.login && SEA_COURSE_TYPES.includes(course.id)) {
      openPasswordModal(course.questions);
      return;
    }

    // The login route checks the session server-side, even on an early tap.
    navigate(() => router.push(course.login || course.questions));
  };

  const handleFetchNewPassword = async () => {
    if (!recoveryPin) {
      setRecoveryError('יש להזין  PIN');
      return;
    }

    try {
      if (recoveredPassword) return;
      setRecoveryLoading(true);
      setRecoveryError('');
      setRecoveredPassword('');

      const res = await axios.post('/api/admin/fetchPassword', {
        username: 'coursePassword',
        pin: recoveryPin,
      });

      setRecoveredPassword(res.data.password);
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        'שגיאת שרת, נסה שוב';
      setRecoveryError(msg);
    } finally {
      setRecoveryLoading(false);
    }
  };

  const handlePasswordSubmit = async () => {
    try {
      const res = await axios.post('/api/coursePassword', { password });
      if (res.data.success) {
        const nextLink = pendingLink;

        setShowPasswordModal(false);
        setPassword('');
        setError('');
        if (nextLink) {
          setPendingLink(null);
          window.location.assign(nextLink);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'שגיאה בשרת, נסה שוב מאוחר יותר');
    }
  };

  useEffect(() => {
    if (status !== 'authenticated') {
      return;
    }

    const requestedCourse = searchParams.get('courseAccess');
    if (!SEA_COURSE_TYPES.includes(requestedCourse)) {
      return;
    }

    openPasswordModal(`/courses/${requestedCourse}/questions`);
    router.replace('/');
  }, [router, searchParams, status]);

  const courseGroups = [
    {
      title: '🚗 רכב ואופנוע',
      courses: [
        {
          id: 'car',
          name: 'רכב פרטי B',
          image: '/images/m4-course.webp',
          link: '/courses/car',
        },
        {
          id: 'motorcycle',
          name: ' אופנוע A',
          image: '/images/course-rider.webp',
          link: '/courses/motorcycle',
        },
      ],
    },
    {
      title: '🚚 משאית',
      courses: [
        {
          id: 'truck-c1',
          name: 'משאית C1',
          image: '/images/course-c1.webp',
          link: '/courses/truck',
        },
        {
          id: 'c-truck',
          name: 'משאית C',
          image: '/images/course-truck.webp',
          link: '/courses/cTruck',
        },
      ],
    },
    {
      title: '🚌 אוטובוס ו 🚜 טרקטור',
      courses: [
        {
          id: 'bus',
          name: 'אוטובוס D',
          image: '/images/course-bus.webp',
          link: '/courses/bus',
        },
        {
          id: 'tractor',
          name: 'טרקטור 1',
          image: '/images/course-tractor.webp',
          link: '/courses/tractor',
        },
      ],
    },
    {
      title: '🌊 רישיונות ים',
      courses: [
        {
          id: 'jetski',
          name: 'אופנוע ים',
          image: '/images/course-jetski.webp',
          link: '/courses/jetski',
        },
        {
          id: 'boat',
          name: ' סירת מנוע ',
          image: '/images/course-boat.webp',
          link: '/courses/boat',
        },
      ],
    },
  ];

  const allCourses = courseGroups.flatMap((group) =>
    group.courses.map((course) => {
      // The two truck cards have different carousel IDs and route names.
      const questions = `${course.link}/questions`;
      const destination = SEA_COURSE_TYPES.includes(course.id)
        ? `/?courseAccess=${course.id}`
        : questions;
      return {
        ...course,
        questions,
        login: status === 'authenticated' ? null : loginHref(destination),
        thumbnail: course.image.replace('/images/', '/images/course-thumbs/'),
        title: t(course.name).trim(),
        group: groupLabel(t(group.title)),
      };
    })
  );
  const featured = ['car', 'motorcycle', 'boat'].map((id) => {
    const c = allCourses.find((course) => course.id === id);
    return { ...c, title: t(c.name).trim() };
  });

  const advantages = [
    { icon: BookOpen, text: 'שיעורים פשוטים וברורים' },
    { icon: Clock3, text: 'זמינות 24/7 בכל מכשיר' },
    { icon: ListChecks, text: 'תרגולים עד שתעברו בהצלחה' },
    { icon: Target, text: 'מותאם אישית לכל סוג רישיון' },
  ];

  return (
    <CinematicPage>
      <Journey courses={featured} />

      <CourseShowcase
        courses={allCourses}
        title={t('בחר את הקורס שלך')}
        intro={t('בחר את סוג הרישיון שלך ותתחיל להתקדם — צעד אחר צעד להצלחה!')}
        start={t('התחל עכשיו')}
        onStart={handleCourses}
        loading={openingCourse}
        dir={dir}
      />

      <section className={styles.benefits}>
        <div>
          <span>{t('תיאוריה חמודי')}</span>
          <h2>{t('למה ללמוד אצלנו?')}</h2>
          <p>{groupLabel(t('למד תיאוריה בקלות, במהירות ובכיף 🚗'))}</p>
        </div>
        <ul>
          {advantages.map((adv) => (
            <li key={adv.text}>
              <adv.icon size={26} strokeWidth={1.6} aria-hidden />
              {t(adv.text)}
            </li>
          ))}
        </ul>
      </section>
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-80">
            <h3 className="text-xl font-bold text-center mb-4">
              {t('הזן סיסמה לקורס')}
            </h3>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handlePasswordSubmit();
              }}
            >
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('סיסמה')}
                className="w-full px-3 py-2 border rounded mb-3 text-black"
                autoFocus
              />

              {error && (
                <p className="text-red-500 text-sm mb-3 text-center">
                  {t(error)}
                </p>
              )}

              <div className="flex gap-3">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded"
                >
                  {t('אישור')}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowPasswordModal(false);
                    setPassword('');
                    setError('');
                  }}
                  className="flex-1 bg-red-400 py-2 rounded"
                >
                  {t('ביטול')}
                </button>

                <button
                  type="button"
                  onClick={() => setShowRecoveryModal(true)}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded"
                >
                  {t('שחזר')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showRecoveryModal && (
        <div
          className="fixed inset-0 z-60 bg-black/70 flex items-center justify-center"
          onClick={() => {
            // ⬅️ click outside closes modal
            setShowRecoveryModal(false);
            setRecoveryPin('');
            setRecoveryError('');
            setRecoveredPassword('');
          }}
        >
          <div
            className="relative bg-white dark:bg-gray-800 rounded-lg p-6 w-80 shadow-xl"
            onClick={(e) => e.stopPropagation()} // ⛔ prevent close when clicking inside
          >
            {/* ❌ Close button */}
            <button
              type="button"
              aria-label="Close"
              onClick={() => {
                setShowRecoveryModal(false);
                setRecoveryPin('');
                setRecoveryError('');
                setRecoveredPassword('');
              }}
              className="
          absolute top-3 end-3
          text-gray-500 hover:text-gray-800
          dark:text-gray-400 dark:hover:text-white
          transition-colors
          text-xl font-bold
        "
            >
              ✕
            </button>

            <h3 className="text-xl font-bold text-center mb-4 text-black dark:text-white">
              {t('שחזור סיסמה (מנהל)')}
            </h3>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleFetchNewPassword();
              }}
            >
              {/* PIN input */}
              <input
                type="password"
                onChange={(e) => setRecoveryPin(e.target.value)}
                placeholder="PIN"
                className="
            w-full px-3 py-2 mb-3 rounded
            bg-white dark:bg-gray-700
            text-black dark:text-white
            border border-gray-300 dark:border-gray-600
            placeholder:text-gray-400 dark:placeholder:text-gray-400
            placeholder:opacity-80
            focus:outline-none focus:ring-2 focus:ring-blue-500
            transition-colors
          "
              />

              {recoveryError && (
                <p className="text-red-500 text-sm mb-3 text-center">
                  {t(recoveryError)}
                </p>
              )}

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={recoveryLoading}
                  className="
              flex-1 bg-blue-600 hover:bg-blue-700
              disabled:opacity-50
              text-white py-2 rounded
              transition-colors
            "
                >
                  {recoveryLoading ? t('מאמת…') : t('אישור')}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowRecoveryModal(false);
                    setRecoveryPin('');
                    setRecoveryError('');
                    setRecoveredPassword('');
                  }}
                  className="
              flex-1 bg-red-400 hover:bg-red-500
              text-white py-2 rounded
              transition-colors
            "
                >
                  {t('ביטול')}
                </button>
              </div>
              {recoveredPassword && (
                <div
                  className="
              mt-4 p-3 rounded
              bg-green-100 dark:bg-green-900/30
              border border-green-300 dark:border-green-700
              text-green-800 dark:text-green-300
              text-center font-mono text-lg
            "
                >
                  {t('הסיסמה:')}{' '}
                  <span className="font-bold">{recoveredPassword}</span>
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </CinematicPage>
  );
}
