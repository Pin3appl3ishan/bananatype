import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import TypingGame from "./components/TypingGame";
import ThemeToggle from "./components/ThemeToggle";
import DifficultyTabs from "./components/DifficultyTabs";
import RoomManager from "./components/RoomManager";
import MultiplayerRoom from "./components/MultiplayerRoom";
import {
  getRandomWordsText,
  fetchWordCounts,
  type TypingText,
  type DifficultyLevel,
} from "./data/sampleTexts";
import type { TypingStats } from "./types/typing";
import { Users, Gamepad2 } from "lucide-react";

type GameMode = "single" | "multiplayer";

function App() {
  const [gameMode, setGameMode] = useState<GameMode>("single");
  const [currentText, setCurrentText] = useState<TypingText | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [finalStats, setFinalStats] = useState<TypingStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<DifficultyLevel>("medium");
  const [wordCounts, setWordCounts] = useState<
    Record<DifficultyLevel, number> | undefined
  >(undefined);

  // Multiplayer state
  const [inRoom, setInRoom] = useState(false);
  const [roomId, setRoomId] = useState<string>("");
  const [playerName, setPlayerName] = useState<string>("");
  const [playerId, setPlayerId] = useState<string>("");

  // Load word counts on mount
  useEffect(() => {
    const loadWordCounts = async () => {
      try {
        const counts = await fetchWordCounts();
        setWordCounts(counts);
      } catch (error) {
        console.error("Error loading word counts:", error);
      }
    };
    loadWordCounts();
  }, []);

  // Load initial text for single player
  useEffect(() => {
    const loadText = async () => {
      setLoading(true);
      try {
        const text = await getRandomWordsText(selectedDifficulty);
        setCurrentText(text);
      } catch (error) {
        console.error("Error loading text:", error);
      } finally {
        setLoading(false);
      }
    };

    if (gameMode === ("single" as GameMode)) {
      loadText();
    }
  }, [selectedDifficulty, gameMode]);

  const handleComplete = (stats: TypingStats) => {
    setFinalStats(stats);
    setShowResults(true);
  };

  const handleRestart = async () => {
    setLoading(true);
    try {
      const text = await getRandomWordsText(selectedDifficulty);
      setCurrentText(text);
    } catch (error) {
      console.error("Error loading new text:", error);
    } finally {
      setLoading(false);
    }
    setShowResults(false);
    setFinalStats(null);
  };

  const handleDifficultyChange = async (difficulty: DifficultyLevel) => {
    setSelectedDifficulty(difficulty);
    setLoading(true);
    try {
      const text = await getRandomWordsText(difficulty);
      setCurrentText(text);
    } catch (error) {
      console.error("Error loading text for difficulty:", error);
    } finally {
      setLoading(false);
    }
    // Reset game state when changing difficulty
    setShowResults(false);
    setFinalStats(null);
  };

  const handleCreateRoom = (
    roomId: string,
    playerName: string,
    playerId: string
  ) => {
    setRoomId(roomId);
    setPlayerName(playerName);
    setPlayerId(playerId);
    setInRoom(true);
  };

  const handleJoinRoom = (
    roomId: string,
    playerName: string,
    playerId: string
  ) => {
    setRoomId(roomId);
    setPlayerName(playerName);
    setPlayerId(playerId);
    setInRoom(true);
  };

  const handleLeaveRoom = () => {
    setInRoom(false);
    setRoomId("");
    setPlayerName("");
    setPlayerId("");
  };

  // If in multiplayer room, show room component
  if (inRoom) {
    return (
      <MultiplayerRoom
        roomId={roomId}
        playerName={playerName}
        playerId={playerId}
        onLeaveRoom={handleLeaveRoom}
      />
    );
  }

  // If multiplayer mode is selected but not in room, show room manager
  if (gameMode === "multiplayer") {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
        <ThemeToggle />
        <RoomManager
          onCreateRoom={handleCreateRoom}
          onJoinRoom={handleJoinRoom}
        />
      </div>
    );
  }

  // Single player mode
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <ThemeToggle />

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            🍌 Banana Type
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Multiplayer Typing Race Game
          </p>
        </motion.div>

        {/* Mode Selector */}
        <div className="flex justify-center mb-8">
          <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
            <button
              onClick={() => setGameMode("single")}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                gameMode === "single"
                  ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              <Gamepad2 className="w-4 h-4" />
              <span>Single Player</span>
            </button>
            <button
              onClick={() => setGameMode("multiplayer")}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                gameMode === "multiplayer"
                  ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Multiplayer</span>
            </button>
          </div>
        </div>

        {/* Difficulty Tabs */}
        <DifficultyTabs
          selectedDifficulty={selectedDifficulty}
          onDifficultyChange={handleDifficultyChange}
          wordCounts={wordCounts}
          disabled={loading}
        />

        {/* Results Screen */}
        {showResults && finalStats && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-2xl mx-auto mb-8 p-6 bg-white dark:bg-gray-800 rounded-lg border-2 border-gray-200 dark:border-gray-700"
          >
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 text-center">
              🎉 Test Complete!
            </h2>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-primary-600 dark:text-primary-400">
                  {finalStats.wpm}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  WPM
                </div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary-600 dark:text-primary-400">
                  {finalStats.accuracy}%
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Accuracy
                </div>
              </div>
            </div>

            <div className="text-center space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <div>Time: {finalStats.elapsedTime.toFixed(1)}s</div>
              <div>
                Words: {finalStats.correctWords}/{finalStats.totalWords}
              </div>
              <div>
                Characters: {finalStats.correctCharacters}/
                {finalStats.totalCharacters}
              </div>
            </div>

            <div className="mt-6 flex space-x-3">
              <button
                onClick={handleRestart}
                className="flex-1 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200"
              >
                Try Again
              </button>
            </div>
          </motion.div>
        )}

        {/* Loading State */}
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">
              Loading {selectedDifficulty} text...
            </p>
          </motion.div>
        )}

        {/* Typing Game */}
        {!showResults && !loading && currentText && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="mb-4 text-center">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                {currentText.title}
              </h3>
              <span className="inline-block px-3 py-1 text-xs font-medium bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-200 rounded-full">
                {currentText.difficulty}
              </span>
            </div>
            <TypingGame text={currentText.text} onComplete={handleComplete} />
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default App;
