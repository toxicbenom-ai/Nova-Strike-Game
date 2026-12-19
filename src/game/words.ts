import { Language, WordPackId } from './types';

export interface WordPackMeta {
  id: WordPackId;
  name: string;
  nameHi: string;
  desc: string;
  descHi: string;
}

export const WORD_PACKS: WordPackMeta[] = [
  {
    id: 'all',
    name: 'All Collections',
    nameHi: 'सभी संग्रह',
    desc: 'Mixed space, nature, and action words across all 50 levels.',
    descHi: 'अंतरिक्ष, प्रकृति और एक्शन शब्दों का पूरा मिश्रण।',
  },
  {
    id: 'space',
    name: 'Space & Sci-Fi',
    nameHi: 'अंतरिक्ष और विज्ञान',
    desc: 'Stars, planets, rockets, lasers, and cosmic terms.',
    descHi: 'तारे, ग्रह, रॉकेट, ऊर्जा और ब्रह्मांड से जुड़े शब्द।',
  },
  {
    id: 'nature',
    name: 'Nature & World',
    nameHi: 'प्रकृति और संसार',
    desc: 'Everyday objects, rivers, sky, animals, and weather.',
    descHi: 'आसमान, नदियाँ, पक्षी, मौसम और रोज़मर्रा के शब्द।',
  },
  {
    id: 'action',
    name: 'Speed & Action',
    nameHi: 'गति और एक्शन',
    desc: 'Punchy verbs and arcade power words for rapid WPM drills.',
    descHi: 'तेज़ टाइपिंग अभ्यास के लिए ऊर्जा और गति वाले शब्द।',
  },
];

interface CategorizedWords {
  kids: string[];
  space: { easy: string[]; medium: string[]; hard: string[]; boss: string[] };
  nature: { easy: string[]; medium: string[]; hard: string[] };
  action: { easy: string[]; medium: string[]; hard: string[] };
}

export const ENGLISH_LIBRARY: CategorizedWords = {
  kids: [
    'sun', 'star', 'moon', 'sky', 'ship', 'zap', 'fly', 'orb', 'ray', 'ion',
    'cat', 'dog', 'hat', 'cup', 'red', 'blue', 'glow', 'beam', 'hero', 'mars',
    'nova', 'fire', 'bolt', 'wing', 'ring', 'zero', 'jump', 'spin', 'zoom', 'fast',
    'wave', 'cool', 'play', 'gold', 'gift', 'seed', 'home', 'wind', 'rain', 'snow',
    'bird', 'fish', 'tree', 'book', 'ball', 'lamp', 'kite', 'cake', 'smile', 'light',
    'cloud', 'comet', 'orbit', 'earth', 'space', 'laser', 'pilot', 'spark', 'magic', 'dream',
    'leaf', 'rose', 'bear', 'frog', 'duck', 'lion', 'deer', 'mint', 'pear', 'plum',
  ],
  space: {
    easy: [
      'orbit', 'comet', 'laser', 'nova', 'star', 'void', 'warp', 'beam', 'flux', 'pulse',
      'flare', 'boost', 'drift', 'pilot', 'radar', 'lunar', 'solar', 'alien', 'droid', 'craft',
      'probe', 'quark', 'spark', 'titan', 'venus', 'pluto', 'astro', 'glide', 'hover', 'turbo',
      'prism', 'hyper', 'force', 'armor', 'cyber', 'delta', 'omega', 'alpha', 'gamma', 'phase',
      'halo', 'ring', 'core', 'dock', 'hull', 'mars', 'moon', 'ion', 'ray', 'pod',
    ],
    medium: [
      'galaxy', 'nebula', 'meteor', 'photon', 'rocket', 'shield', 'vector', 'vortex', 'cosmos', 'quasar',
      'pulsar', 'module', 'engine', 'beacon', 'thruster', 'capsule', 'station', 'eclipse', 'jupiter', 'mercury',
      'saturn', 'neptune', 'gravity', 'horizon', 'mission', 'command', 'scanner', 'circuit', 'antenna', 'reactor',
      'quantum', 'neutron', 'tractor', 'phantom', 'cruiser', 'fighter', 'turret', 'payload', 'booster', 'zenith',
      'aurora', 'corona', 'orbital', 'starlit', 'voyager', 'pioneer', 'uranus', 'apogee', 'binary', 'plasma',
    ],
    hard: [
      'asteroid', 'starship', 'hyperion', 'velocity', 'spectrum', 'protocol', 'antimatter', 'supernova',
      'wormhole', 'telemetry', 'deflector', 'celestial', 'navigator', 'frequency', 'radiation', 'overdrive',
      'interceptor', 'constellation', 'gravitational', 'interstellar', 'singularity', 'accelerator',
      'magnetosphere', 'stratosphere', 'observatory', 'transmission', 'astrophysics', 'propulsion',
      'atmosphere', 'trajectory', 'coordinates', 'afterburner', 'exoplanet', 'lightspeed', 'luminance',
      'heliosphere', 'ionosphere', 'microgravity', 'cryogenic', 'parsec', 'astronaut', 'satellite',
    ],
    boss: [
      'hypernova', 'starbreaker', 'megalith', 'voidwalker', 'chronoship', 'dreadnought',
      'darkmatter', 'overlord', 'eventhorizon', 'stellarcore', 'cosmoshield', 'nebulastorm',
      'galaxydragon', 'quasarknight', 'astromaster', 'omegaflare', 'titanbreaker', 'voidemperor',
    ],
  },
  nature: {
    easy: [
      'river', 'cloud', 'storm', 'ocean', 'forest', 'coral', 'stone', 'amber', 'flame', 'frost',
      'meadow', 'breeze', 'petal', 'cedar', 'maple', 'eagle', 'whale', 'tiger', 'lotus', 'pearl',
      'ridge', 'cliff', 'delta', 'oasis', 'bloom', 'spark', 'grove', 'shore', 'tides', 'misty',
      'flora', 'fauna', 'creek', 'field', 'frost', 'ember', 'grain', 'shell', 'sands', 'winds',
    ],
    medium: [
      'glacier', 'volcano', 'monsoon', 'thunder', 'canyon', 'lagoon', 'savanna', 'horizon', 'blossom', 'panther',
      'dolphin', 'falcon', 'crimson', 'emerald', 'cypress', 'redwood', 'cascade', 'current', 'typhoon', 'rainbow',
      'compass', 'sunrise', 'twilight', 'crystal', 'mineral', 'prairie', 'tundra', 'wetland', 'harvest', 'shelter',
    ],
    hard: [
      'avalanche', 'evergreen', 'sandstone', 'wildflower', 'rainforest', 'lightning', 'whirlwind', 'waterfall',
      'earthquake', 'archipelago', 'ecosystem', 'wilderness', 'atmosphere', 'constellation', 'hemisphere',
      'biosphere', 'sunflower', 'mountainous', 'thunderbolt', 'equilibrium', 'biodiversity',
    ],
  },
  action: {
    easy: [
      'blast', 'clash', 'crisp', 'crush', 'dash', 'dodge', 'drive', 'flash', 'focus', 'forge',
      'guard', 'glide', 'ignite', 'launch', 'power', 'quick', 'rally', 'rapid', 'reach', 'score',
      'sharp', 'shoot', 'slash', 'smash', 'snipe', 'speed', 'spike', 'sprint', 'strike', 'surge',
      'sweep', 'swift', 'swing', 'thrust', 'track', 'twist', 'vault', 'whirl', 'zoom', 'flare',
    ],
    medium: [
      'blaster', 'breaker', 'capture', 'charger', 'combo', 'defend', 'destroy', 'energy', 'engage', 'escape',
      'impact', 'impulse', 'kinetic', 'missile', 'outplay', 'phantom', 'pursuit', 'rampage', 'rebound', 'rescue',
      'revenge', 'shields', 'shatter', 'sniper', 'striker', 'tactics', 'target', 'thunder', 'trigger', 'victory',
    ],
    hard: [
      'precision', 'reflexes', 'dominant', 'momentum', 'overload', 'counterstrike', 'blitzkrieg', 'adrenaline',
      'unstoppable', 'invincible', 'overcharge', 'shockwave', 'ricochet', 'accelerator', 'breakthrough',
      'sharpshooter', 'mastermind', 'champion', 'endurance', 'excellence', 'firepower',
    ],
  },
};

export const HINDI_LIBRARY: CategorizedWords = {
  kids: [
    'तारा', 'चांद', 'सूरज', 'आकाश', 'ग्रह', 'जल', 'नभ', 'रथ', 'मन', 'घर',
    'फल', 'फूल', 'वन', 'हवा', 'दिन', 'रात', 'कमल', 'नदी', 'बादल', 'पवन',
    'मित्र', 'सपना', 'आग', 'किरण', 'रंग', 'खेल', 'नाव', 'पक्षी', 'मछली', 'तितली',
    'आम', 'सेब', 'पेड़', 'बाग', 'देश', 'ध्वज', 'दीप', 'चमक', 'ज्योति', 'उड़ान',
    'गेंद', 'किताब', 'रोशनी', 'सवेरा', 'सागर', 'धरती', 'पहाड़', 'बरसात', 'मोती', 'कोयल',
    'हिरन', 'हाथी', 'घोड़ा', 'मोर', 'तोता', 'ताला', 'घड़ी', 'झील', 'धारा', 'सोना',
  ],
  space: {
    easy: [
      'अंतरिक्ष', 'तारा', 'ग्रह', 'ध्रुव', 'किरण', 'शक्ति', 'रक्षा', 'वेग', 'लक्ष्य', 'वायु',
      'उल्का', 'चक्र', 'कवच', 'यात्रा', 'विमान', 'ऊर्जा', 'तरंग', 'ध्वनि', 'प्रभाव', 'तेज',
      'उड़ान', 'गति', 'दिशा', 'अग्नि', 'ज्वाला', 'चमक', 'आलोक', 'नभचर', 'खगोल', 'मिशन',
      'संकेत', 'रॉकेट', 'कक्षा', 'घेरा', 'बिंदु', 'प्रकाश', 'शिखर', 'अस्त्र', 'धूम', 'नील',
    ],
    medium: [
      'ब्रह्मांड', 'नक्षत्र', 'आकाशगंगा', 'सूर्यमंडल', 'धूमकेतु', 'अंतरिक्षयान', 'प्रक्षेपण', 'महाविस्फोट',
      'कक्षीय', 'उपग्रह', 'सौरमंडल', 'चंद्रमा', 'पृथ्वी', 'बृहस्पति', 'मंगलग्रह', 'संपर्क',
      'सुरक्षा', 'परमाणु', 'विद्युत', 'अन्वेषण', 'अभियान', 'संचार', 'नियंत्रण', 'विकिरण',
      'अवरोधक', 'संवेग', 'ऊर्जाकेंद्र', 'प्रकाशवर्ष', 'केंद्रबिंदु', 'प्रकाशनक्षत्र',
    ],
    hard: [
      'गुरुत्वाकर्षण', 'अंतरतारकीय', 'विद्युतचुंबकीय', 'खगोलविज्ञान', 'प्रणोदनप्रणाली', 'आत्मनिर्भर',
      'नियंत्रणकक्ष', 'अन्वेषणयान', 'अभियांत्रिकी', 'परमगति', 'प्रौद्योगिकी', 'महाकाव्य',
      'सौर्यकिरण', 'प्रत्यावर्तन', 'दूरीमापक', 'ब्रह्मांडविज्ञान', 'तेजस्विता', 'विस्तारक्षेत्र',
    ],
    boss: [
      'महाधूमकेतु', 'अंतरिक्षसम्राट', 'नक्षत्रनाशक', 'सूर्यरक्षक', 'ब्रह्मांडयोद्धा', 'कृष्णविवर',
      'महाविनाशक', 'तारामंडलनायक', 'ऊर्जासम्राट', 'अनंतयोद्धा',
    ],
  },
  nature: {
    easy: [
      'नदी', 'सागर', 'झरना', 'बादल', 'वर्षा', 'हवा', 'पवन', 'धूप', 'छाया', 'मिट्टी',
      'पर्वत', 'घाटी', 'जंगल', 'पौधा', 'पत्ता', 'फूल', 'कली', 'बीज', 'कमल', 'गुलाब',
      'सुबह', 'संध्या', 'ओस', 'बर्फ', 'तूफान', 'बिजली', 'तट', 'रेत', 'लहर', 'चट्टान',
    ],
    medium: [
      'हिमालय', 'समुद्र', 'इंद्रधनुष', 'हरियाली', 'मरुस्थल', 'झंझावात', 'प्रकृति', 'वातावरण',
      'ऋतुराज', 'वसंत', 'शरद', 'मानसून', 'जलवायु', 'नदीतट', 'वनस्पति', 'जीवजगत',
      'पर्वतमाला', 'जलधारा', 'सूर्योदय', 'सूर्यास्त', 'कोहरा', 'बर्फबारी', 'अभयारण्य', 'शिलाखंड',
    ],
    hard: [
      'जैवविविधता', 'पर्यावरण', 'हिमस्खलन', 'प्राकृतिकसौंदर्य', 'महासागर', 'ज्वालामुखी',
      'संतुलनचक्र', 'वायुमंडल', 'वनसंपदा', 'जलसंरक्षण', 'मेघगर्जन', 'शीतकाल',
    ],
  },
  action: {
    easy: [
      'वार', 'जीत', 'हार', 'तेज', 'वेग', 'लक्ष्य', 'प्रहार', 'कदम', 'दौड़', 'छलांग',
      'रफ्तार', 'जोश', 'हिम्मत', 'साहस', 'ताकत', 'बल', 'हल्ला', 'कवच', 'ढाल', 'तीर',
      'चमक', 'झपट', 'रोक', 'मोड़', 'उठान', 'शिखर', 'विजय', 'प्रयास', 'सफल', 'दक्ष',
    ],
    medium: [
      'निशाना', 'रणनीति', 'चुनौती', 'सटीकता', 'संतुलन', 'प्रतिकार', 'आक्रमण', 'सुरक्षाकवच',
      'विजेता', 'योद्धा', 'सेनापति', 'प्रचंड', 'अजेय', 'निरंतर', 'संकल्प', 'उत्कर्ष',
      'वेगवान', 'चपलता', 'पराक्रम', 'उल्लास', 'विस्फोट', 'प्रतीक्षा', 'उद्देश्य', 'विजयी',
    ],
    hard: [
      'विजययात्रा', 'महासंग्राम', 'अद्वितीय', 'अनुशासन', 'एकाग्रता', 'असाधारण',
      'प्रतिस्पर्धा', 'दूरदृष्टि', 'आत्मविश्वास', 'दृढ़संकल्प', 'सर्वश्रेष्ठ', 'उपलब्धि',
    ],
  },
};

export function normalizeWord(str: string): string {
  return str.normalize('NFC').trim();
}

export function getWordsForLevel(
  lang: Language,
  pack: WordPackId,
  level: number,
  isKids: boolean,
  isBoss: boolean
): string[] {
  const lib = lang === 'hi' ? HINDI_LIBRARY : ENGLISH_LIBRARY;

  if (isBoss) return lib.space.boss;
  if (isKids) {
    return pack === 'space'
      ? [...lib.kids.slice(0, 30), ...lib.space.easy.slice(0, 20)]
      : pack === 'nature'
      ? [...lib.nature.easy.slice(0, 25), ...lib.kids.slice(0, 25)]
      : lib.kids;
  }

  const pickTier = (cat: { easy: string[]; medium: string[]; hard: string[] }): string[] => {
    if (level <= 8) return cat.easy;
    if (level <= 18) return [...cat.easy, ...cat.medium];
    if (level <= 30) return cat.medium;
    if (level <= 40) return [...cat.medium, ...cat.hard];
    return cat.hard;
  };

  if (pack === 'space') return pickTier(lib.space);
  if (pack === 'nature') return pickTier(lib.nature);
  if (pack === 'action') return pickTier(lib.action);

  // 'all' mixes all three collections cleanly
  return [
    ...pickTier(lib.space),
    ...pickTier(lib.nature),
    ...pickTier(lib.action),
  ];
}

export function getPackPreviewWords(lang: Language, pack: WordPackId): string[] {
  const lib = lang === 'hi' ? HINDI_LIBRARY : ENGLISH_LIBRARY;
  if (pack === 'space') return [...lib.space.easy.slice(0, 10), ...lib.space.medium.slice(0, 8), ...lib.space.boss.slice(0, 4)];
  if (pack === 'nature') return [...lib.nature.easy.slice(0, 10), ...lib.nature.medium.slice(0, 8), ...lib.nature.hard.slice(0, 4)];
  if (pack === 'action') return [...lib.action.easy.slice(0, 10), ...lib.action.medium.slice(0, 8), ...lib.action.hard.slice(0, 4)];
  return [...lib.space.easy.slice(0, 8), ...lib.nature.easy.slice(0, 7), ...lib.action.easy.slice(0, 7)];
}

export function createSeededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function nextExpectedChar(target: string, typed: string): string {
  const t = normalizeWord(target);
  const p = normalizeWord(typed);
  if (!t.startsWith(p)) return '';
  const remaining = t.slice(p.length);
  if (!remaining) return '';
  const pts = Array.from(remaining);
  return pts[0] ?? '';
}

export function calculateGrade(accuracy: number, peakWpm: number, level: number, score: number): 'S+' | 'S' | 'A' | 'B' | 'C' | 'D' {
  const points = accuracy * 0.45 + Math.min(peakWpm, 100) * 0.35 + Math.min(level * 1.4, 20) + (score >= 4000 ? 10 : 0);
  if (points >= 86 && accuracy >= 95) return 'S+';
  if (points >= 76 && accuracy >= 90) return 'S';
  if (points >= 64) return 'A';
  if (points >= 50) return 'B';
  if (points >= 36) return 'C';
  return 'D';
}

export function calculateStars(accuracy: number, wordsTyped: number): number {
  if (wordsTyped < 2) return 0;
  if (accuracy >= 94) return 3;
  if (accuracy >= 82) return 2;
  return 1;
}
