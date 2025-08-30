package com.bananatype.backend.repository;

import com.bananatype.backend.model.Room;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface RoomRepository extends JpaRepository<Room, Long> {
    
    Optional<Room> findByRoomId(String roomId);
    
    @Query("SELECT r FROM Room r LEFT JOIN FETCH r.players WHERE r.roomId = ?1")
    Optional<Room> findByRoomIdWithPlayers(String roomId);
    
    @Query("SELECT r FROM Room r LEFT JOIN FETCH r.players WHERE r.status = 'WAITING' ORDER BY r.createdAt DESC")
    List<Room> findAvailableRooms();
    
    @Query("SELECT r FROM Room r WHERE r.hostId = ?1 AND r.status IN ('WAITING', 'STARTING', 'ACTIVE')")
    List<Room> findActiveRoomsByHost(String hostId);
    
    @Query("SELECT r FROM Room r WHERE r.createdAt < ?1 AND r.status = 'FINISHED'")
    List<Room> findOldFinishedRooms(LocalDateTime cutoffTime);
    
    boolean existsByRoomId(String roomId);
}
