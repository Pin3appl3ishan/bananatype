import { useEffect, useState } from "react";
import { getPlayerSession } from "../utils/playerSession";

interface ReconnectState {
  isReconnecting: boolean;
  reconnectError: string | null;
  sessionExists: boolean;
}

export const useReconnect = () => {
  const [state, setState] = useState<ReconnectState>({
    isReconnecting: false,
    reconnectError: null,
    sessionExists: false,
  });

  useEffect(() => {
    const session = getPlayerSession();
    setState((prev) => ({ ...prev, sessionExists: !!session }));
  }, []);

  const attemptReconnect = async (roomId: string) => {
    const session = getPlayerSession();
    if (!session) {
      setState((prev) => ({ ...prev, reconnectError: "No session found" }));
      return null;
    }

    setState({
      isReconnecting: true,
      reconnectError: null,
      sessionExists: true,
    });

    try {
      const response = await fetch(
        "http://localhost:8080/api/rooms/reconnect",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            roomId,
            playerId: session.playerId,
            playerName: session.playerName,
          }),
        }
      );

      if (response.ok) {
        const room = await response.json();
        setState({
          isReconnecting: false,
          reconnectError: null,
          sessionExists: true,
        });
        return room;
      } else {
        setState({
          isReconnecting: false,
          reconnectError: "Failed to reconnect to room",
          sessionExists: true,
        });
        return null;
      }
    } catch (error) {
      setState({
        isReconnecting: false,
        reconnectError: "Network error during reconnection",
        sessionExists: true,
      });
      return null;
    }
  };

  return {
    ...state,
    attemptReconnect,
  };
};

