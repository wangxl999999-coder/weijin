import { ForbiddenWord, DetectResult, TextSegment, UserWord, PlatformType } from '../types';
import { getWordsByPlatform } from '../data/forbiddenWords';
import { storage } from './storage';

const escapeRegExp = (str: string): string => {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

export const detectForbiddenWords = (
  text: string,
  platform: PlatformType,
  includeUserWords: boolean = true
): DetectResult[] => {
  if (!text || text.trim().length === 0) {
    return [];
  }

  const results: DetectResult[] = [];
  const systemWords = getWordsByPlatform(platform);
  const allWords: ForbiddenWord[] = [...systemWords];

  if (includeUserWords) {
    const userWords = storage.get<UserWord[]>('user_words', []) || [];
    const platformUserWords = userWords.filter(w => w.platform === platform);
    platformUserWords.forEach(uw => {
      allWords.push({
        id: uw.id,
        word: uw.word,
        platform: uw.platform,
        category: '用户自定义',
        level: 'medium',
        description: '用户自定义违禁词',
        createdAt: uw.createdAt
      });
    });
  }

  const uniqueWords = new Map<string, ForbiddenWord>();
  allWords.forEach(w => {
    if (!uniqueWords.has(w.word)) {
      uniqueWords.set(w.word, w);
    }
  });

  const sortedWords = Array.from(uniqueWords.values()).sort((a, b) => b.word.length - a.word.length);

  const matchedPositions = new Set<number>();

  sortedWords.forEach(wordItem => {
    const regex = new RegExp(escapeRegExp(wordItem.word), 'gi');
    let match;
    while ((match = regex.exec(text)) !== null) {
      const startIndex = match.index;
      const endIndex = startIndex + wordItem.word.length;
      
      const hasOverlap = Array.from(matchedPositions).some(pos => 
        pos >= startIndex && pos < endIndex
      );
      
      if (!hasOverlap) {
        for (let i = startIndex; i < endIndex; i++) {
          matchedPositions.add(i);
        }
        
        results.push({
          word: wordItem.word,
          startIndex,
          endIndex,
          level: wordItem.level,
          platform: wordItem.platform,
          category: wordItem.category,
          description: wordItem.description
        });
      }
    }
  });

  results.sort((a, b) => a.startIndex - b.startIndex);

  console.log('[Detect] Found', results.length, 'sensitive words in', platform, 'platform');
  return results;
};

export const buildTextSegments = (text: string, detectResults: DetectResult[]): TextSegment[] => {
  if (!text) return [];
  if (detectResults.length === 0) {
    return [{ text, isSensitive: false }];
  }

  const segments: TextSegment[] = [];
  let currentIndex = 0;

  const sortedResults = [...detectResults].sort((a, b) => a.startIndex - b.startIndex);

  sortedResults.forEach(result => {
    if (result.startIndex > currentIndex) {
      segments.push({
        text: text.substring(currentIndex, result.startIndex),
        isSensitive: false
      });
    }

    segments.push({
      text: text.substring(result.startIndex, result.endIndex),
      isSensitive: true,
      sensitiveInfo: result
    });

    currentIndex = result.endIndex;
  });

  if (currentIndex < text.length) {
    segments.push({
      text: text.substring(currentIndex),
      isSensitive: false
    });
  }

  return segments;
};

export const getLevelColor = (level: string): string => {
  switch (level) {
    case 'high':
      return '#f53f3f';
    case 'medium':
      return '#ff7d00';
    case 'low':
      return '#165dff';
    default:
      return '#86909c';
  }
};

export const getLevelText = (level: string): string => {
  switch (level) {
    case 'high':
      return '高危';
    case 'medium':
      return '中危';
    case 'low':
      return '低危';
    default:
      return '未知';
  }
};
