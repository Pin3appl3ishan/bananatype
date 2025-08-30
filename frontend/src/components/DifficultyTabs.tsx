import React from "react";
import { motion } from "framer-motion";
import type { DifficultyLevel } from "../data/sampleTexts";

interface DifficultyTabsProps {
  selectedDifficulty: DifficultyLevel;
  onDifficultyChange: (difficulty: DifficultyLevel) => void;
  wordCounts?: Record<DifficultyLevel, number>;
  disabled?: boolean;
}

const DifficultyTabs: React.FC<DifficultyTabsProps> = ({
  selectedDifficulty,
  onDifficultyChange,
  wordCounts,
  disabled = false,
}) => {
  const difficulties: Array<{
    value: DifficultyLevel;
    label: string;
    color: string;
  }> = [
    {
      value: "easy",
      label: "Easy",
      color: "text-green-600 dark:text-green-400",
    },
    {
      value: "medium",
      label: "Medium",
      color: "text-yellow-600 dark:text-yellow-400",
    },
    {
      value: "hard",
      label: "Hard",
      color: "text-red-600 dark:text-red-400",
    },
  ];

  return (
    <div className="flex justify-center mb-6">
      <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
        {difficulties.map((difficulty) => (
          <motion.button
            key={difficulty.value}
            onClick={() => !disabled && onDifficultyChange(difficulty.value)}
            disabled={disabled}
            className={`
              relative px-4 py-2 rounded-md text-sm font-medium transition-all duration-200
              ${
                selectedDifficulty === difficulty.value
                  ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              }
              ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
            `}
            whileHover={!disabled ? { scale: 1.02 } : {}}
            whileTap={!disabled ? { scale: 0.98 } : {}}
          >
            <div className="flex items-center space-x-2">
              <span className={difficulty.color}>{difficulty.label}</span>
              {wordCounts && (
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  ({wordCounts[difficulty.value].toLocaleString()})
                </span>
              )}
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
};

export default DifficultyTabs;


