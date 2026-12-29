import { useEffect, useRef, useState } from 'react';
import { whatsappLink } from '../data/contact';
import { firstSuggestions, getReplies } from '../lib/chatbot';
import { useSiteData } from '../lib/siteData';
import texts from '../locales/chatbot.json';
import details from '../locales/serviceDetails.json';

const STORAGE_KEY = 'chat-messages';
const MAX_LENGTH = 500;
const TYPING_MS = 550;

/** Kept for this tab only, so the chat survives moving between the pages. */
function readMessages() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved.filter((item) => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

function Reply({ reply }) {
  const { lang, answers, whatsapp } = reply;
  const services = [...new Set(answers.flatMap((answer) => answer.services ?? []))];

  return (
    <>
      {answers.map(({ text, items = [] }) => (
        <div key={text} className="chat-bubble" lang={lang}>
          <p>{text}</p>
          {items.length > 0 && (
            <ul>
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </div>
      ))}
      {(whatsapp || services.length > 0) && (
        <div className="chat-links" lang={lang}>
          {services.map((id) => (
            <a key={id} href={`services.html?id=${id}`}>
              {texts[lang]['service-link'].replace('{service}', () => details[lang][id].title)}
            </a>
          ))}
          {whatsapp && (
            <a href={whatsappLink(whatsapp.text)} target="_blank" rel="noopener">
              <i className="fab fa-whatsapp" />
              {whatsapp.label}
            </a>
          )}
        </div>
      )}
    </>
  );
}

/**
 * Chat assistant that runs entirely in the browser (see lib/chatbot.js).
 * Only the visitor's messages are stored; the replies are worked out again.
 * `serviceId` is the service shown on the page, if any.
 */
export default function ChatWidget({ lang, serviceId }) {
  const t = texts[lang];
  useSiteData(); // the client list and WhatsApp number in the replies
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(readMessages);
  const [typing, setTyping] = useState(false);
  const toggleRef = useRef(null);
  const inputRef = useRef(null);
  const logRef = useRef(null);
  const lastMessageRef = useRef(null);
  const replies = getReplies(messages, lang);
  const lastReply = replies.at(-1);
  const options = lastReply?.options ?? firstSuggestions(serviceId, lang);
  // The input follows the language of the conversation.
  const placeholder = texts[lastReply?.lang ?? lang][lastReply?.asking ? 'answer-placeholder' : 'placeholder'];

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    if (!typing) return undefined;
    const timer = setTimeout(() => setTyping(false), TYPING_MS);
    return () => clearTimeout(timer);
  }, [typing, messages]);

  // Bring the newest message to the top, so its reply reads from the start.
  useEffect(() => {
    if (!open || !lastMessageRef.current) return;
    const log = logRef.current;
    log.scrollTop += lastMessageRef.current.getBoundingClientRect().top - log.getBoundingClientRect().top - 18;
  }, [open, messages, typing]);

  useEffect(() => {
    // On touch screens focusing would open the keyboard over the chat.
    if (open && window.matchMedia('(hover: hover)').matches) inputRef.current.focus();
  }, [open]);

  const close = () => {
    setOpen(false);
    toggleRef.current.focus();
  };

  const send = (message) => {
    if (!message) return;
    setMessages((current) => [...current, message]);
    setTyping(true);
  };

  const clear = () => {
    setMessages([]);
    setTyping(false);
  };

  const submit = (event) => {
    event.preventDefault();
    send(inputRef.current.value.trim());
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
            {messages.length > 0 && (
              <button type="button" aria-label={t.clear} title={t.clear} onClick={clear}>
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
            {messages.map((message, index) => {
              const isLast = index === messages.length - 1;
              return (
                // Messages are only ever appended, so the index is stable.
                <div key={index} className="chat-turn" ref={isLast ? lastMessageRef : null}>
                  <p className="chat-bubble from-visitor">{message}</p>
                  {isLast && typing ? (
                    <div className="chat-bubble chat-typing" role="img" aria-label={t.typing}>
                      <span />
                      <span />
                      <span />
                    </div>
                  ) : (
                    <Reply reply={replies[index]} />
                  )}
                </div>
              );
            })}
            {!typing && (
              <div className="chat-suggestions">
                {options.map((item) => (
                  <button key={item} type="button" onClick={() => send(item)}>
                    {item}
                  </button>
                ))}
              </div>
            )}
          </div>
          <form className="chat-form" onSubmit={submit}>
            <input
              ref={inputRef}
              aria-label={placeholder}
              placeholder={placeholder}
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
