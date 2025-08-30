package com.bananatype.backend.repository;

import com.bananatype.backend.model.Player;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PlayerRepository extends JpaRepository<Player, Long> {
    
    Optional<Player> findByPlayerId(String playerId);
    
    List<Player> findByRoomRoomIdOrderByProgressDesc(String roomId);
    
    List<Player> findByRoomRoomIdAndIsFinishedTrueOrderByCompletionTimeMsAsc(String roomId);
    
    @Query("SELECT p FROM Player p WHERE p.room.roomId = ?1 ORDER BY p.finalWpm DESC NULLS LAST, p.completionTimeMs ASC NULLS LAST")
    List<Player> findLeaderboardByRoomId(String roomId);
    
    @Query("SELECT COUNT(p) FROM Player p WHERE p.room.roomId = ?1 AND p.isConnected = true")
    Long countConnectedPlayersByRoomId(String roomId);
    
    void deleteByPlayerId(String playerId);
}
