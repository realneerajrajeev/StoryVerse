import type { StarterSentence } from '../types/game';
import startersData from './starters.json';

const ALL_STARTERS: StarterSentence[] = startersData as StarterSentence[];

export function getAllStarters(): StarterSentence[] {
  return [...ALL_STARTERS];
}

export function dealStarterOptions(
  count = 4,
  rng: () => number = Math.random,
): StarterSentence[] {
  const pool = [...ALL_STARTERS];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  return pool.slice(0, Math.min(count, pool.length));
}

export function tallyVotes(
  options: StarterSentence[],
  votesByPlayer: Record<string, string>,
): Record<string, number> {
  const counts: Record<string, number> = {};
  const validIds = new Set<string>();
  for (const option of options) {
    counts[option.id] = 0;
    validIds.add(option.id);
  }
  for (const starterId of Object.values(votesByPlayer)) {
    if (validIds.has(starterId)) {
      counts[starterId] += 1;
    }
  }
  return counts;
}

export function resolveVoteWinner(
  options: StarterSentence[],
  votesByPlayer: Record<string, string>,
  rng: () => number = Math.random,
): { winner: StarterSentence; wasTie: boolean; topCount: number } {
  if (options.length === 0) {
    throw new Error('Cannot resolve vote winner with zero starter options.');
  }

  const counts = tallyVotes(options, votesByPlayer);
  let topCount = -1;
  for (const option of options) {
    if (counts[option.id] > topCount) {
      topCount = counts[option.id];
    }
  }

  const tiedLeaders = options.filter((opt) => counts[opt.id] === topCount);
  const wasTie = tiedLeaders.length > 1;
  const chosenIndex = wasTie ? Math.floor(rng() * tiedLeaders.length) : 0;
  const winner = tiedLeaders[chosenIndex] ?? tiedLeaders[0];

  return { winner, wasTie, topCount };
}
