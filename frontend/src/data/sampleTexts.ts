// API service for fetching texts from backend
const API_BASE_URL = "http://localhost:8080/api";

export interface TypingText {
  title: string;
  difficulty: string;
  text: string;
}

export type DifficultyLevel = "easy" | "medium" | "hard";

// Fetch random text from backend API with difficulty
export const fetchRandomText = async (
  difficulty: DifficultyLevel = "medium",
  wordCount: number = 35
): Promise<TypingText> => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/rooms/text/random?difficulty=${difficulty}&wordCount=${wordCount}`
    );

    if (!response.ok) {
      throw new Error("Failed to fetch text from server");
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching text from backend:", error);
    // Fallback to local generation if backend is unavailable
    return getFallbackText(difficulty, wordCount);
  }
};

// Get word counts for each difficulty level
export const fetchWordCounts = async (): Promise<
  Record<DifficultyLevel, number>
> => {
  try {
    const response = await fetch(`${API_BASE_URL}/rooms/words/counts`);

    if (!response.ok) {
      throw new Error("Failed to fetch word counts from server");
    }

    const counts = await response.json();
    return {
      easy: counts.easy || 0,
      medium: counts.medium || 0,
      hard: counts.hard || 0,
    };
  } catch (error) {
    console.error("Error fetching word counts:", error);
    return {
      easy: fallbackWords.length,
      medium: fallbackWords.length,
      hard: fallbackWords.length,
    };
  }
};

// Fallback word lists for each difficulty level
const fallbackWords = [
  "the",
  "be",
  "to",
  "of",
  "and",
  "a",
  "in",
  "that",
  "have",
  "I",
  "it",
  "for",
  "not",
  "on",
  "with",
  "he",
  "as",
  "you",
  "do",
  "at",
  "this",
  "but",
  "his",
  "by",
  "from",
  "they",
  "we",
  "say",
  "her",
  "she",
  "or",
  "an",
  "will",
  "my",
  "one",
  "all",
  "would",
  "there",
  "their",
  "what",
  "so",
  "up",
  "out",
  "if",
  "about",
  "who",
  "get",
  "which",
  "go",
  "me",
  "when",
  "make",
  "can",
  "like",
  "time",
  "no",
  "just",
  "him",
  "know",
  "take",
  "people",
  "into",
  "year",
  "your",
  "good",
  "some",
  "could",
  "them",
  "see",
  "other",
  "than",
  "then",
  "now",
  "look",
  "only",
  "come",
  "its",
  "over",
  "think",
  "also",
  "back",
  "after",
  "use",
  "two",
  "how",
  "our",
  "work",
  "first",
  "well",
  "way",
  "even",
  "new",
  "want",
  "because",
  "any",
  "these",
  "give",
  "day",
  "most",
  "us",
];

const mediumFallbackWords = [
  ...fallbackWords,
  "computer",
  "program",
  "system",
  "information",
  "technology",
  "development",
  "software",
  "application",
  "database",
  "network",
  "internet",
  "website",
  "server",
  "client",
  "protocol",
  "algorithm",
  "function",
  "variable",
  "object",
  "class",
  "method",
  "interface",
  "framework",
  "library",
  "component",
  "module",
  "service",
  "controller",
  "repository",
  "entity",
  "configuration",
  "environment",
  "deployment",
  "production",
  "development",
  "testing",
  "debugging",
  "optimization",
  "performance",
  "security",
  "authentication",
  "authorization",
];

const hardFallbackWords = [
  ...mediumFallbackWords,
  "algorithmic",
  "computational",
  "optimization",
  "sophisticated",
  "implementation",
  "architecture",
  "infrastructure",
  "deployment",
  "configuration",
  "authentication",
  "authorization",
  "encryption",
  "decryption",
  "cryptography",
  "blockchain",
  "distributed",
  "microservices",
  "containerization",
  "orchestration",
  "virtualization",
  "cloud",
  "serverless",
  "scalability",
  "reliability",
  "maintainability",
  "extensibility",
  "interoperability",
  "compatibility",
  "standardization",
  "documentation",
  "specification",
];

const getFallbackWordList = (difficulty: DifficultyLevel): string[] => {
  switch (difficulty) {
    case "easy":
      return fallbackWords;
    case "medium":
      return mediumFallbackWords;
    case "hard":
      return hardFallbackWords;
    default:
      return mediumFallbackWords;
  }
};

const generateFallbackWords = (
  wordCount: number,
  wordList: string[]
): string => {
  const words: string[] = [];
  for (let i = 0; i < wordCount; i++) {
    const randomIndex = Math.floor(Math.random() * wordList.length);
    words.push(wordList[randomIndex]);
  }
  return words.join(" ");
};

const getFallbackText = (
  difficulty: DifficultyLevel,
  wordCount: number
): TypingText => {
  const wordList = getFallbackWordList(difficulty);
  const text = generateFallbackWords(wordCount, wordList);

  return {
    title: `Random ${
      difficulty.charAt(0).toUpperCase() + difficulty.slice(1)
    } Text (Fallback)`,
    difficulty,
    text,
  };
};

// Legacy exports for backward compatibility
export const getRandomWordsText = (
  difficulty: DifficultyLevel = "medium",
  wordCount: number = 35
) => fetchRandomText(difficulty, wordCount);

export const getRandomText = (difficulty: DifficultyLevel = "medium") =>
  fetchRandomText(difficulty, 35);

export const getTextByDifficulty = (difficulty: DifficultyLevel) =>
  fetchRandomText(difficulty, 35);
