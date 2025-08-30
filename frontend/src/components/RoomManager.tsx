import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Users,
  Lock,
  Unlock,
  Plus,
  ArrowRight,
  Copy,
  Check,
} from "lucide-react";
import { getPlayerSession, savePlayerSession } from "../utils/playerSession";

interface Room {
  roomId: string;
  name: string;
  hostId: string;
  status: "WAITING" | "STARTING" | "ACTIVE" | "FINISHED";
  players: Player[];
  maxPlayers: number;
  passwordProtected: boolean;
  createdAt: string;
}

interface Player {
  playerId: string;
  name: string;
  wpm: number;
  accuracy: number;
  progress: number;
  isFinished: boolean;
  isConnected: boolean;
  isHost: boolean;
}

interface RoomManagerProps {
  onJoinRoom: (roomId: string, playerName: string, playerId: string) => void;
  onCreateRoom: (roomId: string, playerName: string, playerId: string) => void;
}

const RoomManager: React.FC<RoomManagerProps> = ({
  onJoinRoom,
  onCreateRoom,
}) => {
  const [activeTab, setActiveTab] = useState<"create" | "join">("create");
  const [availableRooms, setAvailableRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(false);
  const [copiedRoomId, setCopiedRoomId] = useState<string | null>(null);

  // Get existing session
  const session = getPlayerSession();

  // Create room form state
  const [createForm, setCreateForm] = useState({
    roomName: "",
    playerName: session?.playerName || "",
    password: "",
    maxPlayers: 10,
  });

  // Join room form state
  const [joinForm, setJoinForm] = useState({
    roomId: "",
    playerName: session?.playerName || "",
    password: "",
  });

  useEffect(() => {
    loadAvailableRooms();
    const interval = setInterval(loadAvailableRooms, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const loadAvailableRooms = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/rooms/available");
      if (response.ok) {
        const rooms = await response.json();
        setAvailableRooms(rooms);
      }
    } catch (error) {
      console.error("Error loading available rooms:", error);
    }
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.roomName.trim() || !createForm.playerName.trim()) return;

    setLoading(true);
    try {
      const response = await fetch("http://localhost:8080/api/rooms/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: createForm.roomName,
          playerName: createForm.playerName,
          password: createForm.password || null,
          maxPlayers: createForm.maxPlayers,
        }),
      });

      if (response.ok) {
        const room = await response.json();
        console.log("Room created response:", room);
        console.log("Players in response:", room.players);

        // Find the player that was just created (should be the host)
        const hostPlayer = room.players.find((p: Player) => p.isHost);
        if (hostPlayer) {
          savePlayerSession(hostPlayer.playerId, createForm.playerName);
          onCreateRoom(room.roomId, createForm.playerName, hostPlayer.playerId);
        } else {
          console.error("Host player not found in room response");
          console.error("Room response:", room);
          // As a fallback, use the hostId if players array is empty
          if (room.players.length === 0 && room.hostId) {
            console.log("Using hostId as fallback");
            savePlayerSession(room.hostId, createForm.playerName);
            onCreateRoom(room.roomId, createForm.playerName, room.hostId);
          }
        }
      } else {
        console.error("Failed to create room");
      }
    } catch (error) {
      console.error("Error creating room:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinForm.roomId.trim() || !joinForm.playerName.trim()) return;

    setLoading(true);
    try {
      const response = await fetch("http://localhost:8080/api/rooms/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: joinForm.roomId.toUpperCase(),
          playerName: joinForm.playerName,
          password: joinForm.password || null,
        }),
      });

      if (response.ok) {
        const room = await response.json();
        console.log("Room joined response:", room);
        console.log("Players in response:", room.players);

        // Find the player that was just created (should be the one with the matching name)
        const newPlayer = room.players.find(
          (p: Player) => p.name === joinForm.playerName && !p.isHost
        );
        if (newPlayer) {
          savePlayerSession(newPlayer.playerId, joinForm.playerName);
          onJoinRoom(room.roomId, joinForm.playerName, newPlayer.playerId);
        } else {
          console.error("New player not found in room response");
          console.error("Room response:", room);
          // As a fallback, generate a temporary ID
          const tempPlayerId = `temp-${Date.now()}`;
          console.log("Using temporary player ID as fallback:", tempPlayerId);
          savePlayerSession(tempPlayerId, joinForm.playerName);
          onJoinRoom(room.roomId, joinForm.playerName, tempPlayerId);
        }
      } else {
        console.error("Failed to join room");
      }
    } catch (error) {
      console.error("Error joining room:", error);
    } finally {
      setLoading(false);
    }
  };

  const copyRoomId = async (roomId: string) => {
    try {
      await navigator.clipboard.writeText(roomId);
      setCopiedRoomId(roomId);
      setTimeout(() => setCopiedRoomId(null), 2000);
    } catch (error) {
      console.error("Failed to copy room ID:", error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "WAITING":
        return "text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900";
      case "STARTING":
        return "text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-900";
      case "ACTIVE":
        return "text-blue-600 bg-blue-100 dark:text-blue-400 dark:bg-blue-900";
      case "FINISHED":
        return "text-gray-600 bg-gray-100 dark:text-gray-400 dark:bg-gray-900";
      default:
        return "text-gray-600 bg-gray-100 dark:text-gray-400 dark:bg-gray-900";
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 p-6 text-white">
          <h1 className="text-3xl font-bold mb-2">🍌 Multiplayer Rooms</h1>
          <p className="text-primary-100">Create or join a typing race room</p>
          {session && (
            <p className="text-primary-200 text-sm mt-2">
              Welcome back, {session.playerName}!
            </p>
          )}
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab("create")}
            className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
              activeTab === "create"
                ? "text-primary-600 border-b-2 border-primary-600 dark:text-primary-400 dark:border-primary-400"
                : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
            }`}
          >
            <Plus className="inline w-4 h-4 mr-2" />
            Create Room
          </button>
          <button
            onClick={() => setActiveTab("join")}
            className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
              activeTab === "join"
                ? "text-primary-600 border-b-2 border-primary-600 dark:text-primary-400 dark:border-primary-400"
                : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
            }`}
          >
            <ArrowRight className="inline w-4 h-4 mr-2" />
            Join Room
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
          {/* Left Column - Forms */}
          <div className="space-y-6">
            {activeTab === "create" ? (
              <motion.form
                key="create"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                onSubmit={handleCreateRoom}
                className="space-y-4"
              >
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Room Name
                  </label>
                  <input
                    type="text"
                    value={createForm.roomName}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, roomName: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    placeholder="Enter room name..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={createForm.playerName}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        playerName: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    placeholder="Enter your name..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Password (Optional)
                  </label>
                  <input
                    type="password"
                    value={createForm.password}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, password: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    placeholder="Leave empty for public room"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Max Players
                  </label>
                  <select
                    value={createForm.maxPlayers}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        maxPlayers: parseInt(e.target.value),
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  >
                    <option value={2}>2 Players</option>
                    <option value={4}>4 Players</option>
                    <option value={6}>6 Players</option>
                    <option value={8}>8 Players</option>
                    <option value={10}>10 Players</option>
                  </select>
                </div>

                <motion.button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {loading ? "Creating..." : "Create Room"}
                </motion.button>
              </motion.form>
            ) : (
              <motion.form
                key="join"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                onSubmit={handleJoinRoom}
                className="space-y-4"
              >
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Room ID
                  </label>
                  <input
                    type="text"
                    value={joinForm.roomId}
                    onChange={(e) =>
                      setJoinForm({ ...joinForm, roomId: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white uppercase"
                    placeholder="Enter 6-digit room code..."
                    maxLength={6}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={joinForm.playerName}
                    onChange={(e) =>
                      setJoinForm({ ...joinForm, playerName: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    placeholder="Enter your name..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Password (if required)
                  </label>
                  <input
                    type="password"
                    value={joinForm.password}
                    onChange={(e) =>
                      setJoinForm({ ...joinForm, password: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    placeholder="Enter room password..."
                  />
                </div>

                <motion.button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {loading ? "Joining..." : "Join Room"}
                </motion.button>
              </motion.form>
            )}
          </div>

          {/* Right Column - Available Rooms */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
              <Users className="w-5 h-5 mr-2" />
              Available Rooms ({availableRooms.length})
            </h3>

            <div className="space-y-3 max-h-96 overflow-y-auto">
              {availableRooms.length === 0 ? (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No rooms available</p>
                  <p className="text-sm">Create a room to get started!</p>
                </div>
              ) : (
                availableRooms.map((room) => (
                  <motion.div
                    key={room.roomId}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-medium text-gray-900 dark:text-white">
                          {room.name}
                        </h4>
                        {room.passwordProtected ? (
                          <Lock className="w-4 h-4 text-yellow-600" />
                        ) : (
                          <Unlock className="w-4 h-4 text-green-600" />
                        )}
                      </div>
                      <div className="flex items-center space-x-2">
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(
                            room.status
                          )}`}
                        >
                          {room.status}
                        </span>
                        <button
                          onClick={() => copyRoomId(room.roomId)}
                          className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                        >
                          {copiedRoomId === room.roomId ? (
                            <Check className="w-4 h-4 text-green-600" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                      <span className="font-mono bg-gray-200 dark:bg-gray-600 px-2 py-1 rounded">
                        {room.roomId}
                      </span>
                      <span>
                        {room.players.length}/{room.maxPlayers} players
                      </span>
                    </div>

                    <div className="mt-2 flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
                      <span>
                        Host:{" "}
                        {room.players.find((p) => p.playerId === room.hostId)
                          ?.name || "Unknown"}
                      </span>
                      <span>•</span>
                      <span>
                        {new Date(room.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default RoomManager;
