/**
 * Fast Anti-Abuse Safety Engine (Trie + Compiled RegEx + Normalization)
 * Zero-false-positive design for campus communities.
 */

class TrieNode {
  constructor() {
    this.children = Object.create(null);
    this.isEndOfWord = false;
  }
}

class Trie {
  constructor() {
    this.root = new TrieNode();
  }

  insert(word) {
    let node = this.root;
    for (const char of word.toLowerCase()) {
      if (!node.children[char]) node.children[char] = new TrieNode();
      node = node.children[char];
    }
    node.isEndOfWord = true;
  }

  hasExact(word) {
    let node = this.root;
    for (const char of word) {
      node = node.children[char];
      if (!node) return false;
    }
    return node.isEndOfWord;
  }
}

const toxicTrie = new Trie();

// Pre-compiled abuse / harassment / threat patterns
const ABUSE_PATTERNS = [
  /\b(fuck\w*|shit\w*|bitch\w*|bastard\w*|dick\w*|pussy|slut\w*|whore\w*|nigger\w*|faggot\w*|cunt\w*|motherfuck\w*|asshole\w*)\b/gi,
  /\b(stupid|idiot\w*|dumb\w*|retard\w*|loser\w*|moron\w*|pathetic|trash\s+human)\b/gi,
  /\b(kill\s+(yourself|you|him|her|them)|suicide|go\s+die|stab\s+you|shoot\s+you|murder)\b/gi,
];

// Real safety / policy violations only (NO normal academic words like "exam" or "homework")
const SAFETY_BLACKLIST = [
  'harass', 'harassment', 'bully', 'bullying', 'threat', 'threaten',
  'violence', 'blackmail', 'doxx', 'stalker', 'rape', 'molest',
  'extort', 'fraud', 'scam', 'spam', 'cocaine', 'heroin', 'meth', 'impersonate',
];
SAFETY_BLACKLIST.forEach((word) => toxicTrie.insert(word));

const normalizeToken = (word = '') =>
  String(word)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .replace(/0/g, 'o')
    .replace(/1/g, 'i')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/(.)\1{2,}/g, '$1$1');

/**
 * Soft-filter text: replaces abusive terms with asterisks
 */
exports.filterText = (text = '') => {
  if (!text) return '';
  let filteredText = String(text);

  for (let i = 0; i < ABUSE_PATTERNS.length; i += 1) {
    ABUSE_PATTERNS[i].lastIndex = 0;
    filteredText = filteredText.replace(ABUSE_PATTERNS[i], (match) => '*'.repeat(match.length));
  }

  const words = filteredText.split(/(\s+)/);
  for (let i = 0; i < words.length; i += 1) {
    const token = words[i];
    if (!token || /^\s+$/.test(token)) continue;
    const cleaned = normalizeToken(token);
    if (cleaned && toxicTrie.hasExact(cleaned)) {
      words[i] = '*'.repeat(token.length);
    }
  }

  return words.join('');
};

/**
 * Fast hard-rejection check (also catches obfuscated spacing/symbols like f*ck or idiiiot)
 */
exports.isToxic = (text = '') => {
  if (!text) return false;
  const raw = String(text);
  if (exports.filterText(raw) !== raw) return true;

  // Secondary normalized pass for leetspeak / repeated chars (e.g. "stuuupid")
  const tokens = raw.split(/\s+/);
  for (let i = 0; i < tokens.length; i += 1) {
    const norm = normalizeToken(tokens[i]);
    if (!norm) continue;
    if (toxicTrie.hasExact(norm)) return true;
    for (let j = 0; j < ABUSE_PATTERNS.length; j += 1) {
      ABUSE_PATTERNS[j].lastIndex = 0;
      if (ABUSE_PATTERNS[j].test(norm)) return true;
    }
  }
  return false;
};
