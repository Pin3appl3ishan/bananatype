import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  Users,
  Play,
  Crown,
  Wifi,
  WifiOff,
  Copy,
  Check,
  LogOut,
} from "lucide-react";
import TypingGame from "./TypingGame";
import type { TypingStats } from "../types/typing";

interface Player {
  playerId: string;
  name: string;
  wpm: number;
  accuracy: number;
  progress: number;
  isFinished: boolean;
  isConnected: boolean;
  isHost: boolean;
  finalWpm?: number;
  finalAccuracy?: number;
}

interface Room {
  roomId: string;
  name: string;
  hostId: string;
  status: "WAITING" | "STARTING" | "ACTIVE" | "FINISHED";
  players: Player[];
  maxPlayers: number;
  isPasswordProtected: boolean;
  typingText: string;
  textTitle: string;
  textDifficulty: string;
}

interface MultiplayerRoomProps {
  roomId: string;
  playerName: string;
  playerId: string;
  onLeaveRoom: () => void;
}

const MultiplayerRoom: React.FC<MultiplayerRoomProps> = ({
  roomId,
  playerId,
  onLeaveRoom,
}) => {
  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedRoomId, setCopiedRoomId] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [showResults, setShowResults] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const pollIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    loadRoom();
    // setupWebSocket(); // Temporarily disabled WebSocket
    setupPolling();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, [roomId]);

  const loadRoom = async () => {
    try {
      const response = await fetch(`http://localhost:8080/api/rooms/${roomId}`);
      if (response.ok) {
        const roomData = await response.json();
        const previousStatus = room?.status;
        console.log("Room status update:", {
          previous: previousStatus,
          current: roomData.status,
        });
        setRoom(roomData);

        // Handle status changes
        if (roomData.status === "STARTING" && previousStatus === "WAITING") {
          console.log("Status changed to STARTING, beginning countdown...");
          // Game is starting, begin countdown
          setCountdown(3);
          startCountdown();
        } else if (roomData.status === "ACTIVE") {
          console.log("Status changed to ACTIVE, starting game...");
          setGameStarted(true);
          setCountdown(null);
        } else if (roomData.status === "FINISHED") {
          console.log("Status changed to FINISHED, showing results...");
          setShowResults(true);
        }
      } else {
        setError("Room not found");
      }
    } catch (error) {
      setError("Failed to load room: " + error);
    } finally {
      setLoading(false);
    }
  };

  const setupPolling = () => {
    pollIntervalRef.current = setInterval(loadRoom, 2000); // Poll every 2 seconds
  };

  const startCountdown = () => {
    console.log("Starting countdown...");
    let count = 3;
    const interval = setInterval(async () => {
      count--;
      setCountdown(count);
      console.log("Countdown:", count);
      if (count <= 0) {
        clearInterval(interval);
        setCountdown(null);
        setGameStarted(true);
        console.log("Countdown finished, activating game...");

        // Change backend status to ACTIVE
        try {
          const response = await fetch(
            `http://localhost:8080/api/rooms/${roomId}/activate?playerId=${playerId}`,
            { method: "POST" }
          );
          if (response.ok) {
            console.log("Game activated successfully");
          } else {
            const errorText = await response.text();
            console.error(
              "Failed to activate game:",
              response.status,
              errorText
            );
          }
        } catch (error) {
          console.error("Failed to activate game:", error);
        }
      }
    }, 1000);
  };

  const handleStartGame = async () => {
    if (!room || room.hostId !== playerId) return;

    try {
      console.log("Sending start game request...");
      const response = await fetch(
        `http://localhost:8080/api/rooms/${roomId}/start?playerId=${playerId}`,
        {
          method: "POST",
        }
      );

      if (response.ok) {
        const result = await response.json();
        console.log("Game start response:", result);
        console.log("Game start requested successfully");
      } else {
        const errorText = await response.text();
        console.error("Failed to start game:", response.status, errorText);
      }
    } catch (error) {
      console.error("Failed to start game:", error);
    }
  };

  const handleLeaveRoom = async () => {
    try {
      await fetch(`http://localhost:8080/api/rooms/players/${playerId}`, {
        method: "DELETE",
      });
    } catch (error) {
      console.error("Failed to leave room:", error);
    }
    onLeaveRoom();
  };

  const copyRoomId = async () => {
    try {
      await navigator.clipboard.writeText(roomId);
      setCopiedRoomId(true);
      setTimeout(() => setCopiedRoomId(false), 2000);
    } catch (error) {
      console.error("Failed to copy room ID:", error);
    }
  };

  const handleGameComplete = (stats: TypingStats) => {
    setShowResults(true);

    // Send completion to WebSocket
    if (wsRef.current) {
      wsRef.current.send(
        JSON.stringify({
          type: "PLAYER_FINISHED",
          roomId: roomId,
          playerId: playerId,
          stats: stats,
        })
      );
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={onLeaveRoom}
            className="bg-primary-600 text-white px-4 py-2 rounded-lg"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!room) {
    return null;
  }

  const isHost = room.hostId === playerId;
  const canStartGame =
    isHost && room.status === "WAITING" && room.players.length >= 1;

  // Debug logging
  console.log("Room debug:", {
    roomId: room.roomId,
    hostId: room.hostId,
    playerId: playerId,
    isHost: isHost,
    status: room.status,
    playersCount: room.players.length,
    canStartGame: canStartGame,
  });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  {room.name}
                </h1>
                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                  <span className="font-mono bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                    {room.roomId}
                  </span>
                  <button
                    onClick={copyRoomId}
                    className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                  >
                    {copiedRoomId ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {room.players.length}/{room.maxPlayers} players
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-500">
                  {room.status}
                </p>
              </div>
              <button
                onClick={handleLeaveRoom}
                className="flex items-center space-x-2 text-red-600 hover:text-red-700 px-3 py-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
              >
                <LogOut className="w-4 h-4" />
                <span>Leave</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Countdown Overlay */}
      {countdown !== null && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="text-8xl font-bold text-white"
          >
            {countdown}
          </motion.div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {!gameStarted && !showResults ? (
          /* Lobby View */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Players List */}
            <div className="lg:col-span-2">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                    <Users className="w-5 h-5 mr-2" />
                    Players ({room.players.length})
                  </h2>
                </div>
                <div className="p-6">
                  <div className="space-y-3">
                    {room.players.map((player, index) => (
                      <motion.div
                        key={player.playerId}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={`flex items-center justify-between p-3 rounded-lg border ${
                          player.playerId === playerId
                            ? "bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-700"
                            : "bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600"
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className="flex items-center space-x-2">
                            {player.isHost ? (
                              <Crown className="w-4 h-4 text-yellow-600" />
                            ) : (
                              <div className="w-4 h-4 rounded-full bg-gray-300 dark:bg-gray-600" />
                            )}
                            {player.isConnected ? (
                              <Wifi className="w-4 h-4 text-green-600" />
                            ) : (
                              <WifiOff className="w-4 h-4 text-red-600" />
                            )}
                          </div>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {player.name}
                          </span>
                          {player.playerId === playerId && (
                            <span className="text-xs bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-200 px-2 py-1 rounded">
                              You
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {index + 1}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Game Info & Controls */}
            <div className="space-y-6">
              {/* Game Info */}
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Game Info
                </h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Text
                    </p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {room.textTitle}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Difficulty
                    </p>
                    <span
                      className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${
                        room.textDifficulty === "easy"
                          ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                          : room.textDifficulty === "medium"
                          ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                          : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                      }`}
                    >
                      {room.textDifficulty}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Words
                    </p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {room.typingText.split(" ").length} words
                    </p>
                  </div>
                </div>
              </div>

              {/* Start Game Button */}
              {isHost && (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                  <button
                    onClick={handleStartGame}
                    disabled={!canStartGame}
                    className={`w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-lg font-medium transition-colors ${
                      canStartGame
                        ? "bg-primary-600 hover:bg-primary-700 text-white"
                        : "bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed"
                    }`}
                  >
                    <Play className="w-5 h-5" />
                    <span>
                      {room.players.length < 1
                        ? "Need at least 1 player"
                        : "Start Game"}
                    </span>
                  </button>
                </div>
              )}

              {/* Waiting Message */}
              {!isHost && (
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
                  <p className="text-blue-800 dark:text-blue-200 text-sm">
                    Waiting for host to start the game...
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : showResults ? (
          /* Results View */
          <div className="max-w-4xl mx-auto">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 text-center">
                🏆 Race Results
              </h2>

              <div className="space-y-4">
                {room.players
                  .sort((a, b) => (b.finalWpm || 0) - (a.finalWpm || 0))
                  .map((player, index) => (
                    <motion.div
                      key={player.playerId}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`flex items-center justify-between p-4 rounded-lg border ${
                        index === 0
                          ? "bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-700"
                          : index === 1
                          ? "bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600"
                          : index === 2
                          ? "bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-700"
                          : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600"
                      }`}
                    >
                      <div className="flex items-center space-x-4">
                        <div className="text-2xl font-bold text-gray-400">
                          #{index + 1}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {player.name}
                            {player.playerId === playerId && (
                              <span className="ml-2 text-xs bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-200 px-2 py-1 rounded">
                                You
                              </span>
                            )}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {player.finalWpm?.toFixed(1) || 0} WPM •{" "}
                            {player.finalAccuracy?.toFixed(1) || 0}% accuracy
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-gray-900 dark:text-white">
                          {player.finalWpm?.toFixed(1) || 0}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          WPM
                        </p>
                      </div>
                    </motion.div>
                  ))}
              </div>

              <div className="mt-6 text-center">
                <button
                  onClick={onLeaveRoom}
                  className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg font-medium"
                >
                  Back to Lobby
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Game View */
          <div className="max-w-4xl mx-auto">
            <TypingGame
              text={room.typingText}
              onComplete={handleGameComplete}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default MultiplayerRoom;
