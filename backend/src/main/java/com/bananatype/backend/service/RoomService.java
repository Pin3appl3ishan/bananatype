package com.bananatype.backend.service;

import com.bananatype.backend.dto.*;
import com.bananatype.backend.dto.ReconnectRequest;
import com.bananatype.backend.model.Player;
import com.bananatype.backend.model.Room;
import com.bananatype.backend.repository.PlayerRepository;
import com.bananatype.backend.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class RoomService {
    
    private final RoomRepository roomRepository;
    private final PlayerRepository playerRepository;
    private final TextService textService;
    private final SecureRandom random = new SecureRandom();
    
    @Transactional
    public RoomResponse createRoom(CreateRoomRequest request) {
        log.info("Creating room: {}", request.getName());
        
        // Generate unique room ID
        String roomId = generateRoomId();
        while (roomRepository.existsByRoomId(roomId)) {
            roomId = generateRoomId();
        }
        
        // Create room
        Room room = new Room();
        room.setRoomId(roomId);
        room.setName(request.getName());
        room.setPassword(request.getPassword());
        room.setMaxPlayers(request.getMaxPlayers());
        
        // Generate unique host ID
        String hostId = UUID.randomUUID().toString();
        room.setHostId(hostId);
        
        // Get random text for the room
        TextService.TypingText typingText = textService.getRandomText();
        room.setTypingText(typingText.getText());
        room.setTextTitle(typingText.getTitle());
        room.setTextDifficulty(typingText.getDifficulty());
        
        // Save room first
        room = roomRepository.save(room);
        
        // Create host player
        Player hostPlayer = new Player();
        hostPlayer.setPlayerId(hostId);
        hostPlayer.setName(request.getPlayerName());
        hostPlayer.setRoom(room);
        hostPlayer = playerRepository.save(hostPlayer);
        
        // Force flush to ensure data is persisted
        playerRepository.flush();
        
        log.info("Room created successfully: {} with ID: {} and host: {}", room.getName(), room.getRoomId(), hostId);
        
        // Fetch the room with players using the custom query
        Room roomWithPlayers = roomRepository.findByRoomIdWithPlayers(roomId)
                .orElseThrow(() -> new RuntimeException("Room not found after creation"));
        
        log.info("Room has {} players after creation", roomWithPlayers.getPlayers().size());
        for (Player p : roomWithPlayers.getPlayers()) {
            log.info("Player: {} - {}", p.getPlayerId(), p.getName());
        }
        
        RoomResponse response = RoomResponse.fromEntity(roomWithPlayers);
        log.info("Response has {} players", response.getPlayers().size());
        
        return response;
    }
    
    @Transactional
    public RoomResponse reconnectPlayer(ReconnectRequest request) {
        log.info("Player {} attempting to reconnect to room: {}", request.getPlayerId(), request.getRoomId());
        
        Room room = roomRepository.findByRoomIdWithPlayers(request.getRoomId())
                .orElseThrow(() -> new RuntimeException("Room not found"));
        
        // Check if player exists in the room
        Player existingPlayer = room.getPlayers().stream()
                .filter(p -> p.getPlayerId().equals(request.getPlayerId()))
                .findFirst()
                .orElse(null);
        
        if (existingPlayer != null) {
            // Player exists, update their connection status
            existingPlayer.setIsConnected(true);
            existingPlayer.setName(request.getPlayerName()); // Update name if changed
            playerRepository.save(existingPlayer);
            log.info("Player {} reconnected to room: {}", request.getPlayerName(), request.getRoomId());
        } else {
            // Player doesn't exist, treat as new join
            if (!room.canJoin()) {
                throw new RuntimeException("Room is not available for joining");
            }
            
            Player newPlayer = new Player();
            newPlayer.setPlayerId(request.getPlayerId());
            newPlayer.setName(request.getPlayerName());
            newPlayer.setRoom(room);
            playerRepository.save(newPlayer);
            log.info("Player {} joined room as new player: {}", request.getPlayerName(), request.getRoomId());
        }
        
        // Fetch updated room
        room = roomRepository.findByRoomIdWithPlayers(request.getRoomId()).orElseThrow();
        return RoomResponse.fromEntity(room);
    }
    
    @Transactional
    public RoomResponse joinRoom(JoinRoomRequest request) {
        log.info("Player {} attempting to join room: {}", request.getPlayerName(), request.getRoomId());
        
        Room room = roomRepository.findByRoomId(request.getRoomId())
                .orElseThrow(() -> new RuntimeException("Room not found"));
        
        // Check if room can be joined
        if (!room.canJoin()) {
            throw new RuntimeException("Room is not available for joining");
        }
        
        // Check password if room is password protected
        if (room.isPasswordProtected()) {
            if (request.getPassword() == null || !request.getPassword().equals(room.getPassword())) {
                throw new RuntimeException("Invalid password");
            }
        }
        
        // Check if player limit reached
        if (room.getPlayers().size() >= room.getMaxPlayers()) {
            throw new RuntimeException("Room is full");
        }
        
        // Create player
        String playerId = UUID.randomUUID().toString();
        Player player = new Player();
        player.setPlayerId(playerId);
        player.setName(request.getPlayerName());
        player.setRoom(room);
        player = playerRepository.save(player);
        
        // Fetch room with all players
        room = roomRepository.findByRoomIdWithPlayers(request.getRoomId()).orElseThrow();
        
        log.info("Player {} joined room: {}", request.getPlayerName(), request.getRoomId());
        return RoomResponse.fromEntity(room);
    }
    
    public Optional<RoomResponse> getRoomById(String roomId) {
        return roomRepository.findByRoomIdWithPlayers(roomId)
                .map(RoomResponse::fromEntity);
    }
    
    public List<RoomResponse> getAvailableRooms() {
        return roomRepository.findAvailableRooms().stream()
                .map(RoomResponse::fromEntity)
                .toList();
    }
    
    @Transactional
    public RoomResponse startGame(String roomId, String playerId) {
        Room room = roomRepository.findByRoomId(roomId)
                .orElseThrow(() -> new RuntimeException("Room not found"));
        
        // Check if player is host
        if (!room.isHost(playerId)) {
            throw new RuntimeException("Only host can start the game");
        }
        
        // Check if room can be started
        if (room.getStatus() != Room.RoomStatus.WAITING) {
            throw new RuntimeException("Game cannot be started in current room state");
        }
        
        // Start the game
        room.setStatus(Room.RoomStatus.STARTING);
        room.setStartedAt(LocalDateTime.now());
        roomRepository.save(room);
        
        log.info("Game started in room: {}", roomId);
        return RoomResponse.fromEntity(room);
    }
    
    @Transactional
    public RoomResponse activateGame(String roomId, String playerId) {
        Room room = roomRepository.findByRoomId(roomId)
                .orElseThrow(() -> new RuntimeException("Room not found"));
        
        // Check if player is host
        if (!room.isHost(playerId)) {
            throw new RuntimeException("Only host can activate the game");
        }
        
        // Check if room can be activated
        if (room.getStatus() != Room.RoomStatus.STARTING) {
            throw new RuntimeException("Game cannot be activated in current room state");
        }
        
        // Activate the game
        room.setStatus(Room.RoomStatus.ACTIVE);
        roomRepository.save(room);
        
        log.info("Game activated in room: {}", roomId);
        return RoomResponse.fromEntity(room);
    }
    
    @Transactional
    public void updatePlayerProgress(String playerId, double wpm, double accuracy, int progress) {
        Player player = playerRepository.findByPlayerId(playerId)
                .orElseThrow(() -> new RuntimeException("Player not found"));
        
        player.updateStats(wpm, accuracy, progress);
        playerRepository.save(player);
        
        // Check if player finished
        Room room = player.getRoom();
        if (room.getTypingText() != null && progress >= room.getTypingText().length()) {
            long completionTime = System.currentTimeMillis() - room.getStartedAt().atZone(java.time.ZoneId.systemDefault()).toInstant().toEpochMilli();
            player.finish(wpm, accuracy, completionTime);
            playerRepository.save(player);
            
            // Check if all players finished
            long finishedPlayers = room.getPlayers().stream()
                    .filter(Player::getIsFinished)
                    .count();
            
            if (finishedPlayers == room.getPlayers().size()) {
                room.setStatus(Room.RoomStatus.FINISHED);
                room.setEndedAt(LocalDateTime.now());
                roomRepository.save(room);
            }
        }
    }
    
    @Transactional
    public void removePlayer(String playerId) {
        log.info("Attempting to remove player: {}", playerId);
        
        playerRepository.findByPlayerId(playerId).ifPresent(player -> {
            Room room = player.getRoom();
            boolean wasHost = room.getHostId().equals(playerId);
            
            log.info("Removing player {} from room {} (wasHost: {})", player.getName(), room.getRoomId(), wasHost);
            
            // Delete the player
            playerRepository.deleteByPlayerId(playerId);
            
            // Flush to ensure deletion is committed
            playerRepository.flush();
            
            // Check if any players remain in the room
            List<Player> remainingPlayers = playerRepository.findByRoomRoomIdOrderByProgressDesc(room.getRoomId());
            log.info("Remaining players in room {}: {}", room.getRoomId(), remainingPlayers.size());
            
            if (remainingPlayers.isEmpty()) {
                // No players left, delete the room
                roomRepository.delete(room);
                roomRepository.flush();
                log.info("Room {} deleted - no players remaining", room.getRoomId());
            } else if (wasHost) {
                // Make the first remaining player the new host
                Player newHost = remainingPlayers.get(0);
                room.setHostId(newHost.getPlayerId());
                roomRepository.save(room);
                roomRepository.flush();
                log.info("Player {} is now host of room {}", newHost.getName(), room.getRoomId());
            }
        });
        
        log.info("Player removal completed for: {}", playerId);
    }
    
    private String generateRoomId() {
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 6; i++) {
            sb.append(chars.charAt(random.nextInt(chars.length())));
        }
        return sb.toString();
    }
}
