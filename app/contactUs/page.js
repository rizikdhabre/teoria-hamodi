'use client';

import { Phone, MapPin, Clock } from 'lucide-react';
import { FaWhatsapp, FaInstagram } from 'react-icons/fa';
import Image from 'next/image';
import CinematicPage from '@/components/landing/CinematicPage';
import { hoursText, useLandingText } from '@/components/landing/copy';
import styles from '@/components/landing/School.module.css';
import { useTranslationStrings } from '@/app/context/TranslationContext';

const WHATSAPP_URL = 'https://wa.me/972549696666';
const INSTAGRAM_URL = 'https://www.instagram.com/teouria_hamodi';
const PHONE_URL = 'tel:+972549696666';
const CONTACT_HEBREW_SOURCES = [
  'יצירת קשר',
  'נשמח לענות על כל שאלה וללוות אתכם בדרך להצלחה',
  'ישראל',
  'ראשון–שישי | 08:00–20:00',
];

export default function ContactPage() {
  const translate = useTranslationStrings(CONTACT_HEBREW_SOURCES);
  const t = useLandingText(translate);

  return (
    <CinematicPage>
      <section data-cover className={`${styles.cover} ${styles.contact}`}>
        <div className={styles.photo}>
          <Image
            src="/images/contact-coast.webp"
            alt=""
            fill
            unoptimized
            priority
          />
        </div>
        <div className={styles.lead}>
          <div className={styles.info}>
            <span>
              <MapPin size={18} aria-hidden />
              {t('ישראל')}
            </span>
            <span>
              <Clock size={18} aria-hidden />
              {hoursText(t('ראשון–שישי | 08:00–20:00'))}
            </span>
          </div>
          <h1>
            {t('יצירת קשר')}
            <i aria-hidden>.</i>
          </h1>
          <p>{t('נשמח לענות על כל שאלה וללוות אתכם בדרך להצלחה')}</p>
          <a className={styles.number} href={PHONE_URL} dir="ltr">
            <Phone size={24} aria-hidden />
            054-969-6666
          </a>
          <div className={styles.social}>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.action}
              aria-label="WhatsApp"
            >
              <FaWhatsapp size={23} aria-hidden /> WhatsApp
            </a>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.action}
              aria-label="Instagram"
            >
              <FaInstagram size={21} aria-hidden /> Instagram
            </a>
          </div>
        </div>
      </section>
    </CinematicPage>
  );
}
