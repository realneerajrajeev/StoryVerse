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

function extractWords(text: string): string[] {
  const matches = text.toLowerCase().match(/[a-z']+/g);
  return matches ? matches.filter((w) => w.length > 0) : [];
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function scorePacing(wordCount: number): number {
  if (wordCount <= 0) return 0;
  if (wordCount >= 8 && wordCount <= 22) return 30;
  if (wordCount < 8) {
    return Math.round((wordCount / 8) * 26);
  }
  // Gentle taper for very long sentences
  const overflow = wordCount - 22;
  return clamp(Math.round(30 - overflow * 0.8), 16, 30);
}

function scoreVocabulary(words: string[]): number {
  if (words.length === 0) return 0;
  const uniqueRatio = new Set(words).size / words.length;
  const richWords = words.filter((w) => w.length >= 6).length;
  const richBonus = Math.min(14, richWords * 3.5);
  return clamp(Math.round(uniqueRatio * 16 + richBonus), 0, 30);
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

export function scoreSentence(commit: StoryCommit): number {
  const trimmed = commit.sentence.trim();
  if (commit.timedOut || trimmed.length === 0) {
    return 0;
  }

  const words = extractWords(trimmed);
  const pacing = scorePacing(words.length); // 0 - 30
  const vocab = scoreVocabulary(words); // 0 - 30
  const wordBonus = commit.wordUsed ? 25 : commit.assignedWord === null ? 10 : 0; // 0 - 25
  const expressiveness = scoreExpressiveness(trimmed); // 0 - 15

  return clamp(pacing + vocab + wordBonus + expressiveness, 0, 100);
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

  // Score every valid commit deterministically
  const scoredCommits: BestLineAward[] = validCommits.map((commit) => ({
    commit,
    sentenceScore: scoreSentence(commit),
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
      validCommits.reduce((sum, c) => sum + (scorePacing(extractWords(c.sentence).length) / 30) * 100, 0) /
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
      const topIds = new Set(topPlayers.map((p) => p.id));
      let bestTiedAward: BestLineAward | null = null;

      for (const entry of scoredCommits) {
        if (!topIds.has(entry.commit.playerId)) continue;
        if (!bestTiedAward || entry.sentenceScore > bestTiedAward.sentenceScore) {
          bestTiedAward = entry;
        }
      }

      if (bestTiedAward) {
        winner =
          topPlayers.find((p) => p.id === bestTiedAward!.commit.playerId) ??
          topPlayers[0];
        tieBreakerReason = `Tied at ${maxPoints} PTS — crowned via highest-scoring Best Story Line!`;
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
