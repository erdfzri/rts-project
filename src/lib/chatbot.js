import clients from '../data/clients.json';
import { CHAT_TOPICS } from '../data/chatTopics';
import { SERVICE_IDS } from '../data/services';
import texts from '../locales/chatbot.json';
import details from '../locales/serviceDetails.json';

const MIN_TYPO_LENGTH = 5;

/** Topics where a person can say more than the assistant. */
const HANDOFF_TOPICS = [
  'unknown',
  'ask-team',
  'price',
  'duration',
  'start',
  'contact',
  'support',
];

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

function matchesWord(word, pattern, allowTypos) {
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

/** Topic id for a visitor's message, or null when nothing is recognised. */
export function findTopic(message) {
  const words = toWords(message);
  // Exact words first, so a typo guess never beats a real match.
  for (const allowTypos of [false, true]) {
    for (const group of CHAT_TOPICS) {
      let best = null;
      let bestScore = 0;
      for (const [topic, keywords] of Object.entries(group)) {
        const score = scoreTopic(words, keywords, allowTypos);
        if (score > bestScore) [best, bestScore] = [topic, score];
      }
      if (best) return best;
    }
  }
  return null;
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
      return clients.map(({ name }) => name);
    case 'tools':
      return SERVICE_IDS.map((id) => {
        const { title, tools } = details[lang][id];
        return `${title}: ${tools.map(({ name }) => name).join(', ')}`;
      });
    default:
      return feature?.items ?? [];
  }
}

/**
 * Answer to a visitor's message: `text`, bullet `items`, the `services` to
 * link to, and whether to offer the team on WhatsApp (`handoff`).
 */
export function getReply(message, lang) {
  const t = texts[lang];
  const topic = findTopic(message) ?? 'unknown';
  const { id, feature, faq } = findInServices(topic, lang);
  const text =
    t.answers[topic] ?? faq?.answer ?? t['feature-answer'].replace('{title}', () => feature.title);

  return {
    topic,
    text,
    items: listFor(topic, lang, feature),
    services: topic === 'services' ? SERVICE_IDS : [id].filter(Boolean),
    handoff: HANDOFF_TOPICS.includes(topic),
  };
}
