import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import type { TypingState, TypingStats } from "../types/typing";

interface TypingGameProps {
  text: string;
  onComplete?: (stats: TypingStats) => void;
  onProgress?: (progress: number) => void;
}

const TypingGame: React.FC<TypingGameProps> = ({
  text,
  onComplete,
  onProgress,
}) => {
  const [state, setState] = useState<TypingState>({
    text,
    currentIndex: 0,
    typedText: "",
    isStarted: false,
    isFinished: false,
    startTime: null,
    endTime: null,
    stats: {
      wpm: 0,
      accuracy: 100,
      elapsedTime: 0,
      totalWords: text.split(" ").length,
      correctWords: 0,
      totalCharacters: text.length,
      correctCharacters: 0,
    },
  });

  const inputRef = useRef<HTMLInputElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Calculate WPM and accuracy
  const calculateStats = useCallback(
    (typedText: string, elapsedTime: number): TypingStats => {
      const words = text.split(" ");
      const typedWords = typedText.trim().split(/\s+/);

      let correctWords = 0;
      let correctCharacters = 0;

      // Count correct words and characters
      for (let i = 0; i < Math.min(typedWords.length, words.length); i++) {
        if (typedWords[i] === words[i]) {
          correctWords++;
          correctCharacters += words[i].length + 1; // +1 for space
        } else {
          // Count correct characters in incorrect words
          const minLength = Math.min(typedWords[i].length, words[i].length);
          for (let j = 0; j < minLength; j++) {
            if (typedWords[i][j] === words[i][j]) {
              correctCharacters++;
            }
          }
        }
      }

      // Count correct characters in remaining text
      const remainingText = text.slice(typedText.length);
      correctCharacters += remainingText.length;

      const wpm = elapsedTime > 0 ? (correctWords / elapsedTime) * 60 : 0;
      const accuracy =
        text.length > 0 ? (correctCharacters / text.length) * 100 : 100;

      return {
        wpm: Math.round(wpm * 100) / 100,
        accuracy: Math.round(accuracy * 100) / 100,
        elapsedTime,
        totalWords: words.length,
        correctWords,
        totalCharacters: text.length,
        correctCharacters,
      };
    },
    [text]
  );

  // Update stats every 100ms
  useEffect(() => {
    if (state.isStarted && !state.isFinished) {
      intervalRef.current = setInterval(() => {
        const elapsedTime = state.startTime
          ? (Date.now() - state.startTime) / 1000
          : 0;
        const newStats = calculateStats(state.typedText, elapsedTime);

        setState((prev) => ({
          ...prev,
          stats: newStats,
        }));

        // Calculate progress percentage
        const progress = (state.currentIndex / text.length) * 100;
        onProgress?.(Math.min(progress, 100));
      }, 100);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [
    state.isStarted,
    state.isFinished,
    state.startTime,
    state.typedText,
    state.currentIndex,
    calculateStats,
    text,
    onProgress,
  ]);

  // Handle input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    if (!state.isStarted) {
      setState((prev) => ({
        ...prev,
        isStarted: true,
        startTime: Date.now(),
      }));
    }

    setState((prev) => {
      const newTypedText = value;
      const newCurrentIndex = value.length;

      // Check if typing is complete
      if (newCurrentIndex >= text.length) {
        const endTime = Date.now();
        const elapsedTime = state.startTime
          ? (endTime - state.startTime) / 1000
          : 0;
        const finalStats = calculateStats(newTypedText, elapsedTime);

        onComplete?.(finalStats);

        return {
          ...prev,
          typedText: newTypedText,
          currentIndex: newCurrentIndex,
          isFinished: true,
          endTime,
          stats: finalStats,
        };
      }

      return {
        ...prev,
        typedText: newTypedText,
        currentIndex: newCurrentIndex,
      };
    });
  };

  // Render text with highlighting
  const renderText = () => {
    const characters = text.split("");
    const typedCharacters = state.typedText.split("");

    return characters.map((char, index) => {
      let className = "typing-remaining";

      if (index < state.currentIndex) {
        // Already typed
        if (typedCharacters[index] === char) {
          className = "typing-correct";
        } else {
          className = "typing-incorrect";
        }
      } else if (index === state.currentIndex) {
        // Current character
        className = "typing-current typing-cursor";
      }

      return (
        <span key={index} className={className}>
          {char === " " ? "\u00A0" : char}
        </span>
      );
    });
  };

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <div className="w-full max-w-4xl mx-auto p-6">
      {/* Stats Display */}
      <div className="flex justify-between items-center mb-6 text-sm">
        <div className="flex space-x-6">
          <div>
            <span className="text-gray-500 dark:text-gray-400">WPM:</span>
            <span className="ml-2 font-semibold text-primary-600 dark:text-primary-400">
              {state.stats.wpm}
            </span>
          </div>
          <div>
            <span className="text-gray-500 dark:text-gray-400">Accuracy:</span>
            <span className="ml-2 font-semibold text-primary-600 dark:text-primary-400">
              {state.stats.accuracy}%
            </span>
          </div>
          <div>
            <span className="text-gray-500 dark:text-gray-400">Time:</span>
            <span className="ml-2 font-semibold text-primary-600 dark:text-primary-400">
              {state.stats.elapsedTime.toFixed(1)}s
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="flex-1 mx-6">
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <motion.div
              className="bg-primary-500 h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{
                width: `${(state.currentIndex / text.length) * 100}%`,
              }}
              transition={{ duration: 0.1 }}
            />
          </div>
        </div>

        <div className="text-right">
          <span className="text-gray-500 dark:text-gray-400">
            {state.currentIndex}/{text.length}
          </span>
        </div>
      </div>

      {/* Typing Area */}
      <div className="relative">
        {/* Hidden input for capturing keystrokes */}
        <input
          ref={inputRef}
          type="text"
          value={state.typedText}
          onChange={handleInputChange}
          className="absolute inset-0 opacity-0 cursor-default"
          disabled={state.isFinished}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck="false"
        />

        {/* Display text */}
        <div
          className="text-xl leading-relaxed font-mono p-6 bg-white dark:bg-gray-800 rounded-lg border-2 border-gray-200 dark:border-gray-700 min-h-[200px] typing-container"
          style={{ maxWidth: "100%", wordWrap: "break-word" }}
        >
          {renderText()}
        </div>
      </div>

      {/* Instructions */}
      {!state.isStarted && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mt-4 text-gray-500 dark:text-gray-400"
        >
          Start typing to begin the test...
        </motion.div>
      )}

      {/* Completion message */}
      {state.isFinished && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center mt-6 p-4 bg-success/10 border border-success/20 rounded-lg"
        >
          <h3 className="text-lg font-semibold text-success mb-2">
            Test Complete!
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Final WPM: {state.stats.wpm} | Accuracy: {state.stats.accuracy}%
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default TypingGame;
