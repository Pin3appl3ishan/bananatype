// Simple session management for player identity
interface PlayerSession {
  playerId: string;
  playerName: string;
  createdAt: number;
}

const SESSION_KEY = "banana-type-session";
const SESSION_DURATION = 24 * 60 * 60 * 1000; // 24 hours

export const getPlayerSession = (): PlayerSession | null => {
  try {
    const stored = localStorage.getItem(SESSION_KEY);
    if (!stored) return null;

    const session = JSON.parse(stored) as PlayerSession;

    // Check if session is expired
    if (Date.now() - session.createdAt > SESSION_DURATION) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }

    return session;
  } catch {
    return null;
  }
};

export const savePlayerSession = (
  playerId: string,
  playerName: string
): void => {
  const session: PlayerSession = {
    playerId,
    playerName,
    createdAt: Date.now(),
  };

  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
};

export const clearPlayerSession = (): void => {
  localStorage.removeItem(SESSION_KEY);
};

export const updatePlayerName = (newName: string): void => {
  const session = getPlayerSession();
  if (session) {
    session.playerName = newName;
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }
};

