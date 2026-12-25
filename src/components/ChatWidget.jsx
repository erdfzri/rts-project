import { useEffect, useRef, useState } from 'react';
import { whatsappLink } from '../data/contact';
import { getReply } from '../lib/chatbot';
import texts from '../locales/chatbot.json';
import details from '../locales/serviceDetails.json';

const STORAGE_KEY = 'chat-questions';
const MAX_LENGTH = 300;

/** Kept for this tab only, so the chat survives moving between the pages. */
function readQuestions() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved.filter((item) => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

function Reply({ question, lang }) {
  const t = texts[lang];
  const { text, items, services, handoff } = getReply(question, lang);

  return (
    <>
      <div className="chat-bubble">
        <p>{text}</p>
        {items.length > 0 && (
          <ul>
            {items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
      </div>
      {(handoff || services.length > 0) && (
        <div className="chat-links">
          {services.map((id) => (
            <a key={id} href={`services.html?id=${id}`}>
              {t['service-link'].replace('{service}', () => details[lang][id].title)}
            </a>
          ))}
          {handoff && (
            <a
              href={whatsappLink(t['whatsapp-message'].replace('{question}', () => question))}
              target="_blank"
              rel="noopener"
            >
              <i className="fab fa-whatsapp" />
              {t.whatsapp}
            </a>
          )}
        </div>
      )}
    </>
  );
}

/**
 * Chat assistant that runs entirely in the browser (see lib/chatbot.js).
 * Only the questions are stored; answers follow the current language.
 */
export default function ChatWidget({ lang }) {
  const t = texts[lang];
  const [open, setOpen] = useState(false);
  const [questions, setQuestions] = useState(readQuestions);
  const toggleRef = useRef(null);
  const inputRef = useRef(null);
  const logRef = useRef(null);
  const lastQuestionRef = useRef(null);
  const suggestions = t.suggestions.filter((item) => !questions.includes(item)).slice(0, 4);

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(questions));
  }, [questions]);

  // Bring the newest question to the top, so its answer reads from the start.
  useEffect(() => {
    if (!open || !lastQuestionRef.current) return;
    const log = logRef.current;
    log.scrollTop += lastQuestionRef.current.getBoundingClientRect().top - log.getBoundingClientRect().top - 18;
  }, [open, questions]);

  useEffect(() => {
    // On touch screens focusing would open the keyboard over the chat.
    if (open && window.matchMedia('(hover: hover)').matches) inputRef.current.focus();
  }, [open]);

  const close = () => {
    setOpen(false);
    toggleRef.current.focus();
  };

  const ask = (question) => {
    if (question) setQuestions((current) => [...current, question]);
  };

  const submit = (event) => {
    event.preventDefault();
    ask(inputRef.current.value.trim());
    inputRef.current.value = '';
  };

  return (
    <>
      <button
        ref={toggleRef}
        type="button"
        className="chat-toggle"
        aria-label={open ? t.close : t.open}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <i className={`fas ${open ? 'fa-chevron-down' : 'fa-comment-dots'}`} />
      </button>
      {open && (
        <section
          className="chat"
          role="dialog"
          aria-labelledby="chat-title"
          onKeyDown={(event) => event.key === 'Escape' && close()}
        >
          <header className="chat-head">
            <img src="img/3d/developer.webp" alt="" width="44" height="44" />
            <div>
              <h2 id="chat-title">{t.title}</h2>
              <p>{t.status}</p>
            </div>
            {questions.length > 0 && (
              <button type="button" aria-label={t.clear} title={t.clear} onClick={() => setQuestions([])}>
                <i className="fas fa-rotate-left" />
              </button>
            )}
            <button type="button" aria-label={t.close} onClick={close}>
              <i className="fas fa-xmark" />
            </button>
          </header>
          <div ref={logRef} className="chat-log" role="log" tabIndex={0} aria-label={t.title}>
            <div className="chat-bubble">
              <p>{t.welcome}</p>
            </div>
            {questions.map((question, index) => (
              // Questions are only ever appended, so the index is stable.
              <div key={index} className="chat-turn" ref={index === questions.length - 1 ? lastQuestionRef : null}>
                <p className="chat-bubble from-visitor">{question}</p>
                <Reply question={question} lang={lang} />
              </div>
            ))}
            <div className="chat-suggestions">
              {suggestions.map((item) => (
                <button key={item} type="button" onClick={() => ask(item)}>
                  {item}
                </button>
              ))}
            </div>
          </div>
          <form className="chat-form" onSubmit={submit}>
            <input
              ref={inputRef}
              aria-label={t.placeholder}
              placeholder={t.placeholder}
              maxLength={MAX_LENGTH}
              autoComplete="off"
              enterKeyHint="send"
            />
            <button type="submit" aria-label={t.send}>
              <i className="fas fa-paper-plane" />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
