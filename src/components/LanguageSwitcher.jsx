const LANGUAGES = { id: 'Indonesia', en: 'English' };

export default function LanguageSwitcher({ lang, label, onChange }) {
  return (
    <div className="language-switcher" role="group" aria-label={label}>
      {Object.entries(LANGUAGES).map(([code, name]) => (
        <button
          type="button"
          key={code}
          lang={code}
          aria-label={name}
          aria-pressed={lang === code}
          onClick={() => onChange(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
