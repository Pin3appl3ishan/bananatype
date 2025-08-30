export interface TypingStats {
  wpm: number;
  accuracy: number;
  elapsedTime: number;
  totalWords: number;
  correctWords: number;
  totalCharacters: number;
  correctCharacters: number;
}

export interface TypingState {
  text: string;
  currentIndex: number;
  typedText: string;
  isStarted: boolean;
  isFinished: boolean;
  startTime: number | null;
  endTime: number | null;
  stats: TypingStats;
}

export interface Theme {
  name: string;
  background: string;
  text: string;
  cursor: string;
  correct: string;
  incorrect: string;
  current: string;
  remaining: string;
}

export interface Room {
  id: string;
  name: string;
  password?: string;
  players: Player[];
  isStarted: boolean;
  text?: string;
  startTime?: number;
}

export interface Player {
  id: string;
  name: string;
  progress: number;
  wpm: number;
  accuracy: number;
  isFinished: boolean;
}
