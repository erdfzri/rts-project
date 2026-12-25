import { useEffect } from 'react';
import {
  DEFAULT_SERVICE,
  SERVICE_ALIASES,
  SERVICE_CHARACTERS,
  SERVICE_IDS,
} from '../data/services';
import common from '../locales/common.json';
import details from '../locales/serviceDetails.json';
import texts from '../locales/services.json';
import { useLanguage } from '../hooks/useLanguage';
import ChatWidget from '../components/ChatWidget';
import Footer from '../components/Footer';
import Header from '../components/Header';
import ScrollTopButton from '../components/ScrollTopButton';
import ServiceDetail from '../components/services/ServiceDetail';
import ServiceIntro from '../components/services/ServiceIntro';

const HOME_URL = 'index.html';

function readServiceId() {
  const id = new URLSearchParams(window.location.search).get('id');
  const current = SERVICE_ALIASES[id] ?? id;
  return SERVICE_IDS.includes(current) ? current : DEFAULT_SERVICE;
}

export default function ServicesPage() {
  const [lang, changeLanguage] = useLanguage({ syncUrl: true });
  const serviceId = readServiceId();
  const service = details[lang][serviceId];
  const t = texts[lang];

  useEffect(() => {
    document.title = `${service.title} | RTSPROJECTS`;
  }, [service]);

  return (
    <>
      <Header lang={lang} onLanguageChange={changeLanguage} homeUrl={HOME_URL} />
      <main id="main">
        <ServiceIntro
          t={t}
          titles={details[lang]}
          service={service}
          serviceId={serviceId}
          homeUrl={HOME_URL}
        />
        <ServiceDetail
          t={t}
          service={service}
          character={SERVICE_CHARACTERS[serviceId]}
          homeUrl={HOME_URL}
        />
      </main>
      <Footer lang={lang} homeUrl={HOME_URL} />
      <ScrollTopButton label={common[lang]['to-top']} />
      <ChatWidget lang={lang} serviceId={serviceId} />
    </>
  );
}
