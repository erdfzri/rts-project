import { useEffect } from 'react';
import common from '../locales/common.json';
import home from '../locales/home.json';
import { useLanguage } from '../hooks/useLanguage';
import { useScrollToHash } from '../hooks/useScrollToHash';
import ChatWidget from '../components/ChatWidget';
import Footer from '../components/Footer';
import Header from '../components/Header';
import ScrollTopButton from '../components/ScrollTopButton';
import About from '../components/home/About';
import Clients from '../components/home/Clients';
import Contact from '../components/home/Contact';
import Hero from '../components/home/Hero';
import Services from '../components/home/Services';

export default function HomePage() {
  const [lang, changeLanguage] = useLanguage();
  const t = home[lang];

  useScrollToHash();
  useEffect(() => {
    document.title = t.title;
  }, [t]);

  return (
    <>
      <Header lang={lang} onLanguageChange={changeLanguage} />
      <main id="main">
        <Hero t={t} />
        <Services t={t} />
        <About t={t} />
        <Clients t={t} />
        <Contact t={t} />
      </main>
      <Footer lang={lang} />
      <ScrollTopButton label={common[lang]['to-top']} />
      <ChatWidget lang={lang} />
    </>
  );
}
