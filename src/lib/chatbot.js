import { CHAT_TOPICS, FOLLOW_UPS, LANGUAGE_WORDS, PAGE_SUGGESTIONS } from '../data/chatTopics';
import { SERVICE_IDS } from '../data/services';
import texts from '../locales/chatbot.json';
import details from '../locales/serviceDetails.json';
import { getSiteData } from './siteData';

const MIN_TYPO_LENGTH = 5;

/** Topics where a person can say more than the assistant. */
const HANDOFF_TOPICS = ['unknown', 'ask-team', 'price', 'duration', 'contact', 'support'];

const [QUESTIONS, SUBJECTS, SMALL_TALK] = CHAT_TOPICS;
const BRIEF_STEPS = ['service', 'need', 'time', 'name'];
const CANCEL_WORDS = ['batal', 'batalkan', 'cancel', 'stop'];
const MAX_ANSWERS = 3;

const toWords = (text) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

/** True when one letter is missing, extra or different, or two are swapped. */
function isTypo(a, b) {
  if (a === b || Math.abs(a.length - b.length) > 1) return a === b;
  let i = 0;
  while (a[i] === b[i]) i += 1;
  const rest = (word, from) => word.slice(from);
  return (
    rest(a, i + 1) === rest(b, i + 1) ||
    rest(a, i + 1) === rest(b, i) ||
    rest(a, i) === rest(b, i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && rest(a, i + 2) === rest(b, i + 2))
  );
}

function matchesWord(word, pattern, allowTypos = false) {
  const open = pattern.endsWith('*');
  const stem = open ? pattern.slice(0, -1) : pattern;
  if (word === stem || (open && word.startsWith(stem))) return true;
  return allowTypos && stem.length >= MIN_TYPO_LENGTH && isTypo(word, stem);
}

/** Number of the message's words that belong to a topic; phrases count more. */
function scoreTopic(words, keywords, allowTypos) {
  return keywords.reduce((score, keyword) => {
    const parts = keyword.split(' ');
    const found = words.some((_, start) =>
      parts.every((part, i) => {
        const word = words[start + i];
        return word !== undefined && matchesWord(word, part, allowTypos);
      }),
    );
    return found ? score + parts.length : score;
  }, 0);
}

/** Best topic of one group for these words, or null. */
function bestTopic(words, group, allowTypos) {
  let best = null;
  let bestScore = 0;
  for (const [topic, keywords] of Object.entries(group)) {
    const score = scoreTopic(words, keywords, allowTypos);
    if (score > bestScore) [best, bestScore] = [topic, score];
  }
  return best;
}

/** Best topic of the first group that matches. */
function findTopic(message, groups = CHAT_TOPICS) {
  const words = toWords(message);
  // Exact words first, so a typo guess never beats a real match.
  for (const allowTypos of [false, true]) {
    for (const group of groups) {
      const topic = bestTopic(words, group, allowTypos);
      if (topic) return topic;
    }
  }
  return null;
}

/**
 * Everything a message asks about, e.g. "biaya dan waktunya?" -> price and
 * duration. Subjects only count as questions when nothing else is asked.
 */
export function findTopics(message) {
  const whole = findTopic(message);
  // A comparison names several things but is one question.
  if (!whole || whole === 'difference' || whole in SMALL_TALK) return [whole ?? 'unknown'];

  const parts = message.split(/[,.?!;&\n]+|\s(?:dan|sama|serta|and|plus)\s/i).map((part) => findTopic(part));
  const group = whole in QUESTIONS ? QUESTIONS : SUBJECTS;
  const topics = [...new Set([...parts, whole])].filter((topic) => topic in group);
  // Starting a project opens the brief, so other questions are answered first.
  const others = topics.filter((topic) => topic !== 'start');
  return (others.length > 0 ? others : topics).slice(0, MAX_ANSWERS);
}

/** 'id' or 'en' when the wording makes it clear, otherwise null. */
export function detectLanguage(message) {
  const words = toWords(message);
  const count = (lang) =>
    words.filter((word) => LANGUAGE_WORDS[lang].some((pattern) => matchesWord(word, pattern))).length;
  const difference = count('id') - count('en');
  if (difference === 0) return null;
  return difference > 0 ? 'id' : 'en';
}

/** The parts of the service pages that carry this topic. */
function findInServices(topic, lang) {
  for (const id of SERVICE_IDS) {
    const { features, faqs } = details[lang][id];
    const feature = features.find((entry) => entry.topic === topic);
    const faq = faqs.find((entry) => entry.topic === topic);
    if (feature || faq) return { id, feature, faq };
  }
  return {};
}

function listFor(topic, lang, feature) {
  switch (topic) {
    case 'services':
      return SERVICE_IDS.map((id) => details[lang][id].title);
    case 'clients':
      return getSiteData().clients.map(({ name }) => name);
    case 'tools':
      return SERVICE_IDS.map((id) => {
        const { title, tools } = details[lang][id];
        return `${title}: ${tools.map(({ name }) => name).join(', ')}`;
      });
    default:
      return feature?.items ?? [];
  }
}

/** One answer; `subject` is what the conversation is about, if known. */
function answer(topic, subject, lang) {
  const t = texts[lang];
  const { id, feature, faq } = findInServices(topic, lang);
  const forSubject = subject && t['answers-for'][topic];
  const text = forSubject
    ? forSubject.replace('{subject}', () => t.subjects[subject])
    : (t.answers[topic] ?? faq?.answer ?? t['feature-answer'].replace('{title}', () => feature.title));

  return {
    text,
    items: listFor(topic, lang, feature),
    services: topic === 'services' ? SERVICE_IDS : [id].filter(Boolean),
  };
}

/** Visible wording for the next step of the project brief. */
function briefReply({ step, answers }, lang) {
  const t = texts[lang].brief;
  const options = {
    service: [...Object.keys(texts[lang].subjects).map((topic) => findInServices(topic, lang).feature.title), t.unsure],
    time: t.times,
  };

  if (step) return { asking: true, answers: [{ text: t[step] }], options: [...(options[step] ?? []), t.cancel] };

  const lines = Object.entries(t.labels).map(([key, label]) => `${label}: ${answers[key]}`);
  const greeting = t.message.replace('{name}', () => answers.name);
  return {
    answers: [{ text: t.done.replace('{name}', () => answers.name), items: lines }],
    whatsapp: { label: t.send, text: `${greeting}\n\n${lines.join('\n')}` },
  };
}

/** Suggested questions after `topic`, without the ones already answered. */
function suggest(topics, answered, lang) {
  const list = topics.flatMap((topic) => FOLLOW_UPS[topic] ?? []);
  return [...new Set([...list, ...FOLLOW_UPS.default])]
    .filter((topic) => topic === 'start' || !answered.has(topic))
    .slice(0, 4)
    .map((topic) => texts[lang].questions[topic]);
}

/** Suggestions before the first message; `serviceId` is the page's service. */
export const firstSuggestions = (serviceId, lang) =>
  (PAGE_SUGGESTIONS[serviceId] ?? FOLLOW_UPS.default).map((topic) => texts[lang].questions[topic]);

/**
 * Replays the visitor's messages and returns one reply for each. A reply has
 * `lang`, `answers` ({ text, items, services }), and optionally `whatsapp`
 * ({ label, text }), `options` (texts the visitor can send with one tap) and
 * `asking` (true when the assistant waits for an answer to its own question).
 */
export function getReplies(messages, siteLang) {
  const answered = new Set();
  let lang = siteLang;
  let subject = null;
  let brief = null;

  return messages.map((message) => {
    if (brief) {
      if (CANCEL_WORDS.includes(toWords(message).join(' '))) {
        brief = null;
        return {
          lang,
          answers: [{ text: texts[lang].brief.cancelled }],
          options: suggest([], answered, lang),
        };
      }
      const answers = { ...brief.answers, [brief.step]: message };
      if (brief.step === 'service') subject = findTopic(message, [SUBJECTS]) ?? subject;
      brief = { answers, step: BRIEF_STEPS.find((step) => !(step in answers)) };
      const reply = { lang, ...briefReply(brief, lang) };
      if (!brief.step) {
        brief = null;
        reply.options = suggest([], answered, lang).filter((text) => text !== texts[lang].questions.start);
      }
      return reply;
    }

    lang = detectLanguage(message) ?? lang;
    const t = texts[lang];
    const topics = findTopics(message);
    const mentioned = findTopic(message, [SUBJECTS]);
    if (mentioned in t.subjects) subject = mentioned;
    topics.forEach((topic) => answered.add(topic));

    if (topics[0] === 'start') {
      // What the visitor already talked about does not need asking again.
      const answers = subject ? { service: findInServices(subject, lang).feature.title } : {};
      brief = { answers, step: BRIEF_STEPS.find((step) => !(step in answers)) };
      const reply = briefReply(brief, lang);
      return { lang, ...reply, answers: [{ text: t.brief.intro }, ...reply.answers] };
    }

    return {
      lang,
      answers: topics.map((topic) => answer(topic, subject, lang)),
      whatsapp: topics.some((topic) => HANDOFF_TOPICS.includes(topic)) && {
        label: t.whatsapp,
        text: t['whatsapp-message'].replace('{question}', () => message),
      },
      options: suggest(topics, answered, lang),
    };
  });
}
