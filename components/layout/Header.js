'use client';
import { useLanguage } from '@/app/context/LanguageContext';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, Globe2, Moon, Sun, UserRound } from 'lucide-react';
import { copy, useLandingText } from '../landing/copy';
import styles from '../landing/Header.module.css';
import { useSession, signOut } from 'next-auth/react';
import { useTheme } from '@/app/context/ThemeContext';
import { useTranslationStrings } from '@/app/context/TranslationContext';

const HEADER_HEBREW_SOURCES = [
  'ברוך הבא -חמודי תיאוריה',
  'יציאה',
  'אודות',
  'בית',
  'צור קשר',
  'הרשמה/כניסה',
];

export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const { data: session, status } = useSession();
  const { lang, changeLang } = useLanguage();
  const pathname = usePathname();
  const isHome = pathname === '/';
  const cinematic = ['/', '/about', '/contactUs', '/login'].includes(pathname);
  const translate = useTranslationStrings(HEADER_HEBREW_SOURCES);
  const t = useLandingText(translate, cinematic);
  const labels = copy[lang];
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openLogo, setOpenLogo] = useState(false);

  const [open, setOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [showHeader, setShowHeader] = useState(true);

  const menuRef = useRef(null);
  const listRef = useRef([]);

  const logoMenuRef = useRef(null);

  // close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (logoMenuRef.current && !logoMenuRef.current.contains(e.target)) {
        setOpenLogo(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const options = [
    { code: 'HE', label: 'HE — עברית' },
    { code: 'AR', label: 'AR — العربية' },
    { code: 'EN', label: 'EN — English' },
  ];

  /* ---------------- Scroll hide/show header ---------------- */
  useEffect(() => {
    const journey =
      cinematic && document.querySelector('[data-cover], #journey > div');
    if (journey) {
      const threshold = isHome ? 0.99 : 0.6;
      const observer = new IntersectionObserver(
        ([entry]) => setShowHeader(entry.intersectionRatio >= threshold),
        { threshold }
      );
      observer.observe(journey);
      return () => observer.disconnect();
    }

    function handleScroll() {
      setShowHeader(window.scrollY === 0);
    }

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [cinematic, isHome, pathname]);

  /* ---------------- Outside click ---------------- */
  useEffect(() => {
    function onClickOutside(e) {
      if (open && menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [open]);

  /* ---------------- Keyboard navigation ---------------- */
  useEffect(() => {
    function onKey(e) {
      if (!open) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setFocusedIndex((i) => (i + 1) % options.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setFocusedIndex((i) => (i - 1 + options.length) % options.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        setOpen(false);
        changeLang(options[focusedIndex].code);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    }

    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, focusedIndex]);

  /* ---------------- Scroll focused item into view ---------------- */
  useEffect(() => {
    if (open && listRef.current[focusedIndex]) {
      listRef.current[focusedIndex].scrollIntoView({ block: 'nearest' });
    }
  }, [focusedIndex, open]);

  /* ---------------- Toggle menu positioning ---------------- */
  function toggleMenu() {
    setOpen((prev) => {
      const willOpen = !prev;
      if (willOpen && menuRef.current) {
        setTimeout(() => {
          const rect = menuRef.current.getBoundingClientRect();
          const dropdown = menuRef.current.querySelector('ul');
          if (!dropdown) return;

          const dropdownWidth = 112;
          const spaceRight = window.innerWidth - rect.right;
          const spaceLeft = rect.left;

          if (spaceRight < dropdownWidth / 2) {
            dropdown.style.left = 'auto';
            dropdown.style.right = '0';
            dropdown.style.transform = 'none';
          } else if (spaceLeft < dropdownWidth / 2) {
            dropdown.style.left = '0';
            dropdown.style.right = 'auto';
            dropdown.style.transform = 'none';
          } else {
            dropdown.style.left = '50%';
            dropdown.style.right = 'auto';
            dropdown.style.transform = 'translateX(-50%)';
          }
        }, 0);
      }
      return willOpen;
    });
  }

  return (
    <>
      {/* HEADER */}
      <header
        className={`${cinematic ? styles.header : ''} fixed top-0 left-0 w-full bg-white/80 dark:bg-gray-900/80 backdrop-blur-md text-gray-900 dark:text-gray-100 shadow-lg z-9999
          transform transition-transform duration-300 ${
            showHeader ? 'translate-y-0' : '-translate-y-full'
          }`}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between px-1 py-4">
          {cinematic && (
            <Link
              href={isHome ? '#journey' : '/'}
              aria-label="Hamodi Theory"
              className={styles.brand}
              dir="ltr"
            >
              <svg viewBox="0 0 52 36" fill="currentColor" aria-hidden="true">
                <path d="M12 1h10l-4 12h13l4-12h10L34 35H24l4-13H15l-4 13H1z" />
                <path d="M48 1h4L41 35h-4z" />
              </svg>
              <span>
                Hamodi<small>Theory</small>
              </span>
            </Link>
          )}
          {/* Logo + Greeting */}
          {status === 'authenticated' && (
            <div
              className={cinematic ? styles.account : 'relative'}
              ref={logoMenuRef}
            >
              {/* Avatar + Welcome */}
              <div className="flex items-center gap-3">
                <button
                  aria-label={t(HEADER_HEBREW_SOURCES[0])}
                  aria-expanded={openLogo}
                  onClick={() => setOpenLogo((prev) => !prev)}
                  className="focus:outline-none"
                >
                  <img
                    src={
                      session.user.image ||
                      '/images/avatar.png' ||
                      '/avatar.png'
                    }
                    alt="Profile"
                    className="w-10 h-10 rounded-full object-cover ring-2 ring-white/30 hover:ring-white/60 transition"
                  />
                </button>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {t('ברוך הבא -חמודי תיאוריה')}
                </span>
              </div>

              {/* Dropdown */}
              {openLogo && (
                <div
                  className="
      absolute right-0 mt-3 w-48
      rounded-2xl
      bg-white/90 backdrop-blur-xl
      shadow-[0_10px_40px_rgba(0,0,0,0.2)]
      border border-black/5
      z-50 overflow-hidden
    "
                >
                  {/* Logout */}
                  <button
                    onClick={() => signOut({ callbackUrl: '/' })}
                    className="
        w-full flex items-center justify-center gap-2
        px-5 py-3 text-sm font-medium
        text-red-500
        hover:bg-red-50
        transition
      "
                  >
                    <span>{t('יציאה')}</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Navigation */}
          <nav className="hidden md:flex gap-8 font-medium text-gray-900 dark:text-white">
            {cinematic && <Link href="/#courses">{labels.courses}</Link>}
            <Link
              href="/about"
              aria-current={pathname === '/about' ? 'page' : undefined}
              className="hover:text-blue-400"
            >
              {t('אודות')}
            </Link>
            <Link
              href={isHome ? '#journey' : '/'}
              aria-current={isHome ? 'page' : undefined}
              className="hover:text-blue-400"
            >
              {t('בית')}
            </Link>
            <Link
              href="/contactUs"
              aria-current={pathname === '/contactUs' ? 'page' : undefined}
              className="hover:text-blue-400"
            >
              {t('צור קשר')}
            </Link>
            <Link href="/login" className="hover:text-blue-400">
              {cinematic && <UserRound size={17} aria-hidden />}
              {t('הרשמה/כניסה')}
            </Link>
          </nav>
          <button
            onClick={toggleTheme}
            aria-label={labels.theme}
            className="ml-3 w-10 h-10 rounded-full
             bg-gray-200 dark:bg-gray-700
             flex items-center justify-center
             hover:scale-105 transition"
          >
            {cinematic ? (
              theme === 'dark' ? (
                <Sun size={19} />
              ) : (
                <Moon size={19} />
              )
            ) : theme === 'dark' ? (
              '🌙'
            ) : (
              '☀️'
            )}
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden flex flex-col gap-1"
            aria-label={labels.menu}
            aria-expanded={mobileMenuOpen}
          >
            <span className="w-6 h-0.5 bg-gray-900 dark:bg-white"></span>

            <span className="w-6 h-0.5 bg-gray-900 dark:bg-white"></span>

            <span className="w-6 h-0.5 bg-gray-900 dark:bg-white"></span>
          </button>

          {/* Language Dropdown */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={open}
              onClick={toggleMenu}
              className="w-10 h-10 rounded-full border border-gray-300 dark:border-gray-200
                         text-xs shadow-lg font-semibold flex items-center
                         justify-center hover:bg-gray-200 dark:hover:bg-gray-700
                         text-gray-900 dark:text-white"
            >
              {cinematic && <Globe2 size={17} strokeWidth={1.7} />}
              {lang}
              {cinematic && <ChevronDown size={13} />}
            </button>

            {open && (
              <ul
                role="listbox"
                className="absolute right-0 sm:left-1/2 sm:-translate-x-1/2 mt-2
                           bg-white dark:bg-gray-800/90 backdrop-blur-md
                           border border-gray-300 dark:border-gray-700
                           rounded-xl shadow-lg w-28 max-h-32 overflow-y-auto
                           text-sm text-gray-900 dark:text-gray-200"
              >
                {options.map((opt, i) => (
                  <li key={opt.code}>
                    <button
                      ref={(el) => (listRef.current[i] = el)}
                      role="option"
                      aria-selected={lang === opt.code}
                      onClick={() => {
                        if (opt.code !== lang) changeLang(opt.code);
                        setOpen(false);
                      }}
                      className={`w-full text-right px-3 py-2 hover:bg-gray-200 dark:hover:bg-gray-700
                       ${focusedIndex === i ? 'bg-gray-200 dark:bg-gray-700' : ''}`}
                    >
                      {opt.label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <nav className="md:hidden bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 flex flex-col items-center gap-4 py-3 font-medium ">
            <Link href="/about" onClick={() => setMobileMenuOpen(false)}>
              {t('אודות')}
            </Link>
            {cinematic && (
              <Link href="/#courses" onClick={() => setMobileMenuOpen(false)}>
                {labels.courses}
              </Link>
            )}
            <Link
              href={isHome ? '#journey' : '/'}
              onClick={() => setMobileMenuOpen(false)}
            >
              {t('בית')}
            </Link>
            <Link href="/contactUs" onClick={() => setMobileMenuOpen(false)}>
              {t('צור קשר')}
            </Link>
            <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
              {t('הרשמה/כניסה')}
            </Link>
          </nav>
        )}
      </header>
    </>
  );
}
