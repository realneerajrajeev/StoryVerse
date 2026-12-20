import type {
  BestLineAward,
  CriticMetrics,
  CriticReport,
  Player,
  StarterSentence,
  StoryCommit,
} from '../types/game';

const EMPTY_STORY_QUOTES = [
  'A daring avant-garde masterpiece made entirely of dramatic cosmic silence.',
  'Minimalism taken to its absolute galaxy-brained extreme: zero lines, infinite suspense.',
];

const LOW_TIER_QUOTES = [
  'Short, chaotic, and charmingly unhinged—like a meteor shower in a teacup.',
  'The plot took a bold detour through hyperspace, yet somehow still raised a smile.',
];

const MID_TIER_QUOTES = [
  'A lively cosmic romp with unexpected twists and crisp arcade energy.',
  'Playful pacing and clever turns keep this collaborative tale orbiting fun territory.',
];

const HIGH_TIER_QUOTES = [
  'Electric vocabulary, razor-sharp timing, and plot twists worthy of a 16-bit classic!',
  'A dazzling nebula of wit and imagination—the literary council awards enthusiastic applause.',
];

const MASTERPIECE_QUOTES = [
  'Pure 16-bit literary stardust! Every line landed with blockbuster precision and cosmic flair.',
  'Instant StoryVerse Hall of Fame material—rich vocabulary, stellar pacing, and unforgettable twists!',
];

const STOPWORDS = new Set([
  'the', 'and', 'for', 'that', 'with', 'this', 'from', 'have', 'were', 'was',
  'are', 'but', 'not', 'you', 'your', 'they', 'their', 'them', 'she', 'her',
  'his', 'him', 'our', 'out', 'all', 'one', 'two', 'into', 'onto', 'over',
  'under', 'about', 'there', 'here', 'just', 'very', 'some', 'more', 'what',
  'which', 'who', 'whom', 'will', 'would', 'could', 'should', 'had', 'has',
  'been', 'being', 'than', 'also', 'only', 'even', 'much', 'many', 'such',
]);

const VERB_OR_AUX_WORDS = new Set([
  'is', 'are', 'was', 'were', 'be', 'been', 'am', 'has', 'have', 'had', 'do',
  'does', 'did', 'can', 'could', 'will', 'would', 'shall', 'should', 'may',
  'might', 'must', 'ran', 'run', 'walk', 'saw', 'see', 'said', 'say', 'told',
  'tell', 'found', 'find', 'made', 'make', 'took', 'take', 'gave', 'give',
  'went', 'go', 'came', 'come', 'knew', 'know', 'felt', 'feel', 'heard',
  'hear', 'looked', 'look', 'turned', 'opened', 'closed', 'grabbed', 'kept',
  'left', 'stood', 'sat', 'spoke', 'wrote', 'read', 'sent', 'called', 'sang',
  'flew', 'soared', 'shimmered', 'glowed', 'whispered', 'noticed', 'realized',
  'decided', 'discovered', 'answered', 'laughed', 'shouted', 'dropped', 'pulled',
]);

const TRANSITION_CUES = new Set([
  'suddenly', 'meanwhile', 'however', 'instead', 'immediately', 'before',
  'after', 'while', 'when', 'although', 'because', 'finally', 'then', 'yet',
  'still', 'soon', 'until', 'without', 'through', 'inside', 'behind', 'across',
  'quickly', 'quietly', 'carefully', 'nervously', 'slowly', 'just',
]);

function extractWords(text: string): string[] {
  const matches = text.toLowerCase().match(/[a-z']+/g);
  return matches ? matches.filter((w) => w.length > 0) : [];
}

function extractContentStems(text: string): Set<string> {
  const stems = new Set<string>();
  for (const w of extractWords(text)) {
    const clean = w.replace(/'/g, '');
    if (clean.length < 4 || STOPWORDS.has(clean)) continue;
    // Lightweight stem prefix (first 4-5 chars) so "printer"/"printed", "office"/"offices" match
    stems.add(clean.length > 5 ? clean.slice(0, 5) : clean);
  }
  return stems;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function scoreGrammar(sentence: string, words: string[]): number {
  const trimmed = sentence.trim();
  if (!trimmed || words.length === 0) return 0;

  let score = 0;

  // 1. Proper opening capitalization (+6)
  if (/^["'“‘]?[A-Z]/.test(trimmed)) {
    score += 6;
  }

  // 2. Proper terminal punctuation (+7)
  if (/[.!?]["'”’]?$/.test(trimmed)) {
    score += 7;
  }

  // 3. Complete clause length & verb presence (+14)
  if (words.length >= 5) {
    score += 6;
  } else if (words.length >= 3) {
    score += 2;
  }

  const hasVerbLike = words.some(
    (w) =>
      VERB_OR_AUX_WORDS.has(w) ||
      (w.length >= 5 && /(ed|ing|es|ized|ised)$/.test(w)),
  );
  if (hasVerbLike) {
    score += 8;
  }

  // 4. Clean spacing & balanced punctuation (+8, penalized for errors)
  let cleanliness = 8;
  // Duplicate consecutive words like "the the"
  for (let i = 1; i < words.length; i += 1) {
    if (words[i] === words[i - 1]) {
      cleanliness -= 4;
      break;
    }
  }
  // Excessive ALL-CAPS shouting (excluding acronyms like CEO/HR/CPU/VP/AI/Q3)
  const rawTokens = trimmed.split(/\s+/);
  const shoutingWords = rawTokens.filter(
    (t) => /^[A-Z]{4,}$/.test(t.replace(/[^A-Za-z]/g, '')),
  );
  if (shoutingWords.length >= 2) {
    cleanliness -= 4;
  }
  // Unbalanced double quotes or parentheses
  const quoteCount = (trimmed.match(/"/g) ?? []).length;
  const openParen = (trimmed.match(/\(/g) ?? []).length;
  const closeParen = (trimmed.match(/\)/g) ?? []).length;
  if (quoteCount % 2 !== 0 || openParen !== closeParen) {
    cleanliness -= 3;
  }
  // Double punctuation noise like "???" or ",,,"
  if (/[,.!?;:]{3,}/.test(trimmed)) {
    cleanliness -= 3;
  }

  score += Math.max(0, cleanliness);
  return clamp(score, 0, 35);
}

export interface SentenceFlowContext {
  openingSentence?: string;
  previousSentences?: string[];
}

function scoreStoryFlow(
  sentence: string,
  words: string[],
  context?: SentenceFlowContext,
): number {
  if (words.length === 0) return 0;

  const hasTransition = words.some((w) => TRANSITION_CUES.has(w));
  const hasReferentialPronoun = words.some((w) =>
    ['he', 'she', 'they', 'it', 'we', 'this', 'that', 'these', 'those', 'their', 'his', 'her'].includes(w),
  );

  // If no prior context was provided, score based on narrative connectivity cues
  const contextParts = [
    context?.openingSentence ?? '',
    ...(context?.previousSentences ?? []).slice(-2),
  ].filter((part) => part.trim().length > 0);

  if (contextParts.length === 0) {
    return clamp(16 + (hasTransition ? 8 : 0) + (hasReferentialPronoun ? 6 : 0), 0, 35);
  }

  const contextStems = extractContentStems(contextParts.join(' '));
  const sentenceStems = extractContentStems(sentence);

  let overlapCount = 0;
  for (const stem of sentenceStems) {
    if (contextStems.has(stem)) {
      overlapCount += 1;
    }
  }

  // Strong continuity reward for referencing ongoing story elements + smooth transitions
  const overlapRatio =
    sentenceStems.size > 0 ? overlapCount / sentenceStems.size : 0;
  let flowScore = 6;
  if (overlapCount >= 3) {
    flowScore += 18 + Math.min(4, overlapRatio * 6);
  } else if (overlapCount === 2) {
    flowScore += 14 + Math.min(4, overlapRatio * 6);
  } else if (overlapCount === 1) {
    flowScore += 9 + Math.min(4, overlapRatio * 6);
  } else if (!hasTransition && !hasReferentialPronoun) {
    // Abrupt off-topic deviation penalty
    flowScore = 2;
  }

  if (hasTransition) flowScore += 5;
  if (hasReferentialPronoun) flowScore += 3;

  return clamp(flowScore, 0, 35);
}

function scorePacing(wordCount: number): number {
  if (wordCount <= 0) return 0;
  if (wordCount >= 8 && wordCount <= 22) {
    // Subtle continuous peak around 14 words for decimal-level differentiation
    const distFromIdeal = Math.abs(wordCount - 14);
    return clamp(15 - distFromIdeal * 0.12, 13.5, 15);
  }
  if (wordCount < 8) {
    return (wordCount / 8) * 12;
  }
  const overflow = wordCount - 22;
  return clamp(15 - overflow * 0.5, 8, 15);
}

function scoreVocabulary(words: string[]): number {
  if (words.length === 0) return 0;
  const uniqueRatio = new Set(words).size / words.length;
  const richCount = words.filter((w) => w.length >= 6).length;
  const richRatio = richCount / words.length;
  const avgWordLen =
    words.reduce((sum, w) => sum + w.length, 0) / words.length;
  const lenBonus = clamp((avgWordLen - 3.5) * 0.6, 0, 2);
  return clamp(uniqueRatio * 4.5 + Math.min(3.5, richRatio * 9) + lenBonus, 0, 10);
}

function scoreExpressiveness(sentence: string): number {
  const trimmed = sentence.trim();
  if (!trimmed) return 0;
  let score = 4;
  if (/[.!?]$/.test(trimmed)) score += 4;
  if (/[!?]/.test(trimmed)) score += 4;
  if (/[,;:"'—-]/.test(trimmed)) score += 3;
  return clamp(score, 0, 15);
}

export function scoreSentence(
  commit: StoryCommit,
  context?: SentenceFlowContext,
): number {
  const trimmed = commit.sentence.trim();
  if (commit.timedOut || trimmed.length === 0) {
    return 0;
  }

  const words = extractWords(trimmed);
  const grammar = scoreGrammar(trimmed, words); // 0 - 35 (grammatical accuracy & structure)
  const flow = scoreStoryFlow(trimmed, words, context); // 0 - 35 (continuity with story)
  const pacing = scorePacing(words.length); // 0 - 15 (natural sentence length)
  const vocab = scoreVocabulary(words); // 0 - 10 (vocabulary variety)
  const wordCraftBonus = commit.wordUsed ? 5 : 0; // 0 - 5 (small bonus; points never override quality)

  const rawTotal = clamp(grammar + flow + pacing + vocab + wordCraftBonus, 0, 100);
  return Math.round(rawTotal * 100) / 100;
}

function pickQuote(criticsScore: number, validCount: number, seed: number): string {
  if (validCount === 0) {
    return EMPTY_STORY_QUOTES[seed % EMPTY_STORY_QUOTES.length];
  }
  if (criticsScore < 4.5) {
    return LOW_TIER_QUOTES[seed % LOW_TIER_QUOTES.length];
  }
  if (criticsScore < 7.0) {
    return MID_TIER_QUOTES[seed % MID_TIER_QUOTES.length];
  }
  if (criticsScore < 8.8) {
    return HIGH_TIER_QUOTES[seed % HIGH_TIER_QUOTES.length];
  }
  return MASTERPIECE_QUOTES[seed % MASTERPIECE_QUOTES.length];
}

export function scoreToHalfStars(criticsScore: number): number {
  const rounded = Math.round(criticsScore) / 2;
  return clamp(rounded, 0.5, 5.0);
}

export interface EvaluateStoryInput {
  openingSentence: StarterSentence | null;
  commits: StoryCommit[];
  players: Player[];
}

export function evaluateStory(input: EvaluateStoryInput): CriticReport {
  const { commits, players } = input;
  const validCommits = commits.filter(
    (c) => !c.timedOut && c.sentence.trim().length > 0,
  );

  // Score every valid commit deterministically with full story context (grammar + flow)
  const scoredCommits: BestLineAward[] = validCommits.map((commit, idx) => ({
    commit,
    sentenceScore: scoreSentence(commit, {
      openingSentence: input.openingSentence?.text ?? '',
      previousSentences: validCommits.slice(0, idx).map((c) => c.sentence),
    }),
  }));

  // Select Best Story Line (highest score; earliest commit breaks exact score ties)
  let bestLine: BestLineAward | null = null;
  for (const entry of scoredCommits) {
    if (!bestLine || entry.sentenceScore > bestLine.sentenceScore) {
      bestLine = entry;
    }
  }

  // Compute aggregate CriticMetrics & Critics Score (1.0 - 10.0)
  let metrics: CriticMetrics;
  let criticsScore: number;

  if (validCommits.length === 0) {
    metrics = {
      vocabularyRichness: 0,
      randomWordUsagePct: 0,
      sentencePacing: 0,
      expressiveness: 0,
    };
    criticsScore = 2.0;
  } else {
    const allWords = validCommits.flatMap((c) => extractWords(c.sentence));
    const uniqueCount = new Set(allWords).size;
    const richCount = allWords.filter((w) => w.length >= 6).length;
    const vocabRichness =
      allWords.length === 0
        ? 0
        : clamp(
            Math.round((uniqueCount / allWords.length) * 65 + Math.min(35, (richCount / validCommits.length) * 14)),
            0,
            100,
          );

    const commitsWithRolledWords = commits.filter((c) => c.assignedWord !== null);
    const wordsUsedCount = commitsWithRolledWords.filter((c) => c.wordUsed).length;
    const randomWordUsagePct =
      commitsWithRolledWords.length > 0
        ? Math.round((wordsUsedCount / commitsWithRolledWords.length) * 100)
        : 75;

    const avgPacing = Math.round(
      validCommits.reduce((sum, c) => sum + (scorePacing(extractWords(c.sentence).length) / 15) * 100, 0) /
        validCommits.length,
    );

    const avgExpressiveness = Math.round(
      validCommits.reduce((sum, c) => sum + (scoreExpressiveness(c.sentence) / 15) * 100, 0) /
        validCommits.length,
    );

    metrics = {
      vocabularyRichness: vocabRichness,
      randomWordUsagePct,
      sentencePacing: avgPacing,
      expressiveness: avgExpressiveness,
    };

    const weightedPct =
      vocabRichness * 0.35 +
      randomWordUsagePct * 0.25 +
      avgPacing * 0.25 +
      avgExpressiveness * 0.15;

    // Map 0..100 composite into 1.0..10.0 rounded to 1 decimal place
    const rawScore = 1.0 + (weightedPct / 100) * 9.0;
    criticsScore = clamp(Math.round(rawScore * 10) / 10, 1.0, 10.0);
  }

  const starRating = scoreToHalfStars(criticsScore);
  const seed = validCommits.length + Math.round(criticsScore * 10) + players.length;
  const criticQuote = pickQuote(criticsScore, validCommits.length, seed);

  // Winner determination + Best Story Line tie-breaker
  let winner: Player | null = null;
  let wasTieBreaker = false;
  let tieBreakerReason: string | null = null;
  let rankedPlayers: Player[] = [];

  if (players.length > 0) {
    const maxPoints = Math.max(...players.map((p) => p.points));
    const topPlayers = players.filter((p) => p.points === maxPoints);

    if (topPlayers.length === 1) {
      winner = topPlayers[0];
      wasTieBreaker = false;
      tieBreakerReason = null;
    } else {
      wasTieBreaker = true;
      // Compare tied players by their decimal-precision average Story Grammar & Critics score
      // (with their highest single sentence decimal score as secondary precision tie-breaker).
      const tiedStats = topPlayers.map((player) => {
        const playerAwards = scoredCommits.filter((e) => e.commit.playerId === player.id);
        const avgScore =
          playerAwards.length > 0
            ? Math.round(
                (playerAwards.reduce((sum, e) => sum + e.sentenceScore, 0) /
                  playerAwards.length) *
                  100,
              ) / 100
            : 0;
        const bestSingle =
          playerAwards.length > 0
            ? Math.max(...playerAwards.map((e) => e.sentenceScore))
            : 0;
        return { player, avgScore, bestSingle, count: playerAwards.length };
      });

      tiedStats.sort((a, b) => {
        if (b.avgScore !== a.avgScore) return b.avgScore - a.avgScore;
        if (b.bestSingle !== a.bestSingle) return b.bestSingle - a.bestSingle;
        return 0;
      });

      const topStat = tiedStats[0];
      const runnerUpStat = tiedStats[1];

      if (topStat && topStat.count > 0) {
        winner = topStat.player;
        const comparison = runnerUpStat
          ? `${topStat.avgScore.toFixed(2)} vs ${runnerUpStat.avgScore.toFixed(2)}`
          : `${topStat.avgScore.toFixed(2)}`;
        tieBreakerReason = `Tied at ${maxPoints} PTS — won via Story Grammar & Critics score (${comparison})!`;
      } else {
        winner = topPlayers[0];
        tieBreakerReason = `Tied at ${maxPoints} PTS — no lines submitted, awarded by turn order.`;
      }
    }

    const others = players
      .filter((p) => p.id !== winner?.id)
      .sort((a, b) => b.points - a.points);
    rankedPlayers = winner ? [winner, ...others] : others;
  }

  return {
    criticsScore,
    starRating,
    criticQuote,
    bestLine,
    winner,
    wasTieBreaker,
    tieBreakerReason,
    rankedPlayers,
    metrics,
  };
}

export function formatFullStoryForCopy(
  openingSentence: StarterSentence | null,
  commits: StoryCommit[],
  report: CriticReport,
): string {
  const lines: string[] = ['STORYVERSE — COMPLETE THE STORY', ''];

  if (openingSentence) {
    lines.push(`Opening: ${openingSentence.text}`);
  }

  const validCommits = commits.filter(
    (c) => !c.timedOut && c.sentence.trim().length > 0,
  );

  if (validCommits.length > 0) {
    for (const commit of validCommits) {
      lines.push(`${commit.playerName}: ${commit.sentence.trim()}`);
    }
  } else {
    lines.push('(No story lines were submitted this match.)');
  }

  lines.push('');
  lines.push(`Critics Score: ${report.criticsScore.toFixed(1)} / 10 (${report.starRating} / 5 stars)`);
  lines.push(`"${report.criticQuote}"`);

  if (report.winner) {
    lines.push(`Winner: ${report.winner.name} (${report.winner.points} PTS)`);
  }

  return lines.join('\n');
}
