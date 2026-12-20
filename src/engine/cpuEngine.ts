import type { Player, VocabularyWord, WordDecision } from '../types/game';
import { containsTargetWord } from './turnEngine';

export const CPU_PLAYER_ID = 'cpu-storybot';

export type StoryTheme =
  | 'cosmic'
  | 'mystery'
  | 'magic'
  | 'tech'
  | 'comedy'
  | 'adventure';

export interface CpuResponseInput {
  previousSentence: string;
  openingSentence: string;
  assignedWord: VocabularyWord | null;
  usedTemplateIds: string[];
  rng?: () => number;
}

export interface CpuResponseOutput {
  sentence: string;
  templateId: string;
  theme: StoryTheme;
  wordDecision: WordDecision;
  usedWord: boolean;
}

interface CpuTemplate {
  id: string;
  text: string;
}

const THEME_KEYWORDS: Record<StoryTheme, string[]> = {
  cosmic: [
    'star',
    'planet',
    'galaxy',
    'orbit',
    'comet',
    'nebula',
    'astronaut',
    'moon',
    'space',
    'rocket',
    'meteor',
    'cosmos',
    'alien',
    'lunar',
    'constellation',
  ],
  mystery: [
    'shadow',
    'secret',
    'clue',
    'clock',
    'midnight',
    'library',
    'whisper',
    'locked',
    'footprint',
    'vanish',
    'detective',
    'attic',
    'riddle',
    'fog',
    'mystery',
  ],
  magic: [
    'dragon',
    'wizard',
    'spell',
    'wand',
    'portal',
    'potion',
    'crystal',
    'enchant',
    'castle',
    'rune',
    'phoenix',
    'fairy',
    'curse',
    'realm',
    'magic',
  ],
  tech: [
    'robot',
    'laser',
    'circuit',
    'computer',
    'signal',
    'hologram',
    'machine',
    'drone',
    'code',
    'cyber',
    'engine',
    'radar',
    'glitch',
    'server',
    'console',
  ],
  comedy: [
    'banana',
    'sneeze',
    'chicken',
    'pancake',
    'pickle',
    'disco',
    'llama',
    'clown',
    'wobble',
    'silly',
    'spaghetti',
    'penguin',
    'giggle',
    'squirrel',
    'socks',
  ],
  adventure: [
    'map',
    'island',
    'mountain',
    'jungle',
    'pirate',
    'compass',
    'bridge',
    'canyon',
    'cave',
    'treasure',
    'ship',
    'trail',
    'volcano',
    'storm',
    'explorer',
  ],
};

const PLAIN_TEMPLATES: Record<StoryTheme, CpuTemplate[]> = {
  cosmic: [
    {
      id: 'cosmic-plain-1',
      text: 'Just then, a shimmering comet arced across the viewport and lit up an uncharted star gate ahead.',
    },
    {
      id: 'cosmic-plain-2',
      text: 'Zero-gravity alarms chimed softly as the hull drifted toward a glowing ring of floating moonstones.',
    },
    {
      id: 'cosmic-plain-3',
      text: 'From the edge of the nebula, a steady beacon pulsed in rhythm with the ship navigation console.',
    },
  ],
  mystery: [
    {
      id: 'mystery-plain-1',
      text: 'Beneath the creaking floorboards, a brass key glinted beside a hastily folded note dated fifty years ago.',
    },
    {
      id: 'mystery-plain-2',
      text: 'A sudden draft snuffed out the lantern, leaving only glowing chalk arrows pointing deeper down the corridor.',
    },
    {
      id: 'mystery-plain-3',
      text: 'Before anyone could blink, the antique clock struck thirteen and a hidden panel slid open with a click.',
    },
  ],
  magic: [
    {
      id: 'magic-plain-1',
      text: 'Sparks of cobalt fire danced along the archway as ancient runes awakened and hummed an old incantation.',
    },
    {
      id: 'magic-plain-2',
      text: 'A pocket-sized crystal began to levitate, projecting a swirling map of enchanted towers above their palms.',
    },
    {
      id: 'magic-plain-3',
      text: 'With a soft chime, the emerald mist parted to reveal a talking owl perched on a floating spellbook.',
    },
  ],
  tech: [
    {
      id: 'tech-plain-1',
      text: 'Every holoscreen flickered to life at once, streaming coordinates from a dormant satellite in high orbit.',
    },
    {
      id: 'tech-plain-2',
      text: 'A tiny maintenance drone zipped past, welding a glowing bypass circuit that unlocked the sealed bulkhead.',
    },
    {
      id: 'tech-plain-3',
      text: 'The main terminal beeped twice and printed a single warning: manual override required in ten seconds.',
    },
  ],
  comedy: [
    {
      id: 'comedy-plain-1',
      text: 'Out of nowhere, a runaway tuba rolled across the room and honked right at the most dramatic moment.',
    },
    {
      id: 'comedy-plain-2',
      text: 'Everyone froze as a very confident pigeon wearing tiny sunglasses marched in and claimed the best seat.',
    },
    {
      id: 'comedy-plain-3',
      text: 'To make matters sillier, the gravity boots hiccuped and bounced the whole crew into a pile of pillows.',
    },
  ],
  adventure: [
    {
      id: 'adventure-plain-1',
      text: 'Ahead of them, the rope bridge swayed over a roaring waterfall while golden carvings glinted on the far cliff.',
    },
    {
      id: 'adventure-plain-2',
      text: 'The brass compass spun wildly before locking onto a vine-covered cavern humming with distant echoes.',
    },
    {
      id: 'adventure-plain-3',
      text: 'Thunder rolled over the ridge as the weathered treasure map revealed a second trail inked in silver.',
    },
  ],
};

const WORD_TEMPLATES: Record<StoryTheme, CpuTemplate[]> = {
  cosmic: [
    {
      id: 'cosmic-word-1',
      text: 'Across the starlit deck, the crew felt a sudden {{WORD}} shift as the wormhole opened right before them.',
    },
    {
      id: 'cosmic-word-2',
      text: 'With unmistakable {{WORD}} energy, the lunar beacon guided their vessel safely through the asteroid belt.',
    },
    {
      id: 'cosmic-word-3',
      text: 'The star chart flickered and highlighted a {{WORD}} signal echoing from the far side of the galaxy.',
    },
  ],
  mystery: [
    {
      id: 'mystery-word-1',
      text: 'Hidden inside the velvet-lined drawer lay a {{WORD}} clue that finally connected every midnight whisper.',
    },
    {
      id: 'mystery-word-2',
      text: 'With a {{WORD}} glance down the foggy hallway, the detective realized the locked door had opened by itself.',
    },
    {
      id: 'mystery-word-3',
      text: 'The dusty ledger revealed a {{WORD}} pattern that only appeared when held beneath the library lamp.',
    },
  ],
  magic: [
    {
      id: 'magic-word-1',
      text: 'A swirling {{WORD}} aura wrapped around the crystal staff and awakened the sleeping portal in the courtyard.',
    },
    {
      id: 'magic-word-2',
      text: 'The ancient dragon tilted its head, impressed by such a {{WORD}} display of courage and quick thinking.',
    },
    {
      id: 'magic-word-3',
      text: 'In a flash of {{WORD}} starlight, the enchanted cloak lifted them cleanly over the castle battlements.',
    },
  ],
  tech: [
    {
      id: 'tech-word-1',
      text: 'The mainframe logged a {{WORD}} anomaly just as the holographic shield snapped into full power.',
    },
    {
      id: 'tech-word-2',
      text: 'Running a {{WORD}} diagnostic, the friendly robot rerouted every laser grid with a triumphant chirp.',
    },
    {
      id: 'tech-word-3',
      text: 'A {{WORD}} pulse raced through the neon circuitry and decoded the encrypted transmission in seconds.',
    },
  ],
  comedy: [
    {
      id: 'comedy-word-1',
      text: 'In the most {{WORD}} twist of the evening, a parade of juggling penguins waddled straight through the doorway.',
    },
    {
      id: 'comedy-word-2',
      text: 'Trying to stay serious, the captain offered a {{WORD}} salute while balancing a wobbling stack of pancakes.',
    },
    {
      id: 'comedy-word-3',
      text: 'Even the disco-loving llama paused to admire such a {{WORD}} plan before tapping the glowing red button.',
    },
  ],
  adventure: [
    {
      id: 'adventure-word-1',
      text: 'Guided by a {{WORD}} hunch, the explorers leaped across the canyon stones toward the hidden temple.',
    },
    {
      id: 'adventure-word-2',
      text: 'As the storm cleared, a {{WORD}} shimmer rose from the treasure chest buried beneath the ancient roots.',
    },
    {
      id: 'adventure-word-3',
      text: 'With a {{WORD}} grin, the navigator unfurled the sails and steered straight into the uncharted lagoon.',
    },
  ],
};

export function createCpuOpponent(): Player {
  return {
    id: CPU_PLAYER_ID,
    name: 'StoryBot CPU',
    avatarType: 'preset',
    avatarValue: 'robot',
    isHost: false,
    isReady: true,
    points: 0,
  };
}

export function detectStoryTheme(text: string): StoryTheme {
  const normalized = text.toLowerCase();
  if (!normalized.trim()) {
    return 'cosmic';
  }

  let bestTheme: StoryTheme = 'cosmic';
  let bestScore = 0;

  (Object.keys(THEME_KEYWORDS) as StoryTheme[]).forEach((theme) => {
    const score = THEME_KEYWORDS[theme].reduce((count, keyword) => {
      const regex = new RegExp(`\\b${keyword}`, 'i');
      return count + (regex.test(normalized) ? 1 : 0);
    }, 0);

    if (score > bestScore) {
      bestScore = score;
      bestTheme = theme;
    }
  });

  return bestTheme;
}

function pickTemplate(
  pool: CpuTemplate[],
  usedTemplateIds: string[],
  rng: () => number,
): CpuTemplate {
  const usedSet = new Set(usedTemplateIds);
  const unused = pool.filter((item) => !usedSet.has(item.id));
  const candidates = unused.length > 0 ? unused : pool;
  const idx = Math.floor(rng() * candidates.length);
  return candidates[idx] ?? candidates[0];
}

export function generateCpuResponse(input: CpuResponseInput): CpuResponseOutput {
  const rng = input.rng ?? Math.random;
  const contextText = input.previousSentence.trim() || input.openingSentence.trim();
  const theme = detectStoryTheme(contextText);

  if (input.assignedWord) {
    const shouldUseWord = rng() < 0.8;
    if (shouldUseWord) {
      const template = pickTemplate(WORD_TEMPLATES[theme], input.usedTemplateIds, rng);
      const sentence = template.text.replace(/\{\{WORD\}\}/g, input.assignedWord.word);
      const usedWord = containsTargetWord(sentence, input.assignedWord.word);
      return {
        sentence,
        templateId: template.id,
        theme,
        wordDecision: 'accepted',
        usedWord,
      };
    }

    const template = pickTemplate(PLAIN_TEMPLATES[theme], input.usedTemplateIds, rng);
    return {
      sentence: template.text,
      templateId: template.id,
      theme,
      wordDecision: 'skipped',
      usedWord: false,
    };
  }

  const template = pickTemplate(PLAIN_TEMPLATES[theme], input.usedTemplateIds, rng);
  return {
    sentence: template.text,
    templateId: template.id,
    theme,
    wordDecision: 'none',
    usedWord: false,
  };
}
