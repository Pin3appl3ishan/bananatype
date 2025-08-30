package com.bananatype.backend.controller;

import com.bananatype.backend.dto.GameStartMessage;
import com.bananatype.backend.dto.ProgressUpdateMessage;
import com.bananatype.backend.dto.RoomResponse;
import com.bananatype.backend.service.RoomService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

@Controller
@RequiredArgsConstructor
@Slf4j
public class GameWebSocketController {
    
    private final SimpMessagingTemplate messagingTemplate;
    private final RoomService roomService;
    
    @MessageMapping("/game/progress")
    public void updateProgress(@Payload ProgressUpdateMessage message) {
        try {
            log.debug("Received progress update: {}", message);
            
            // Update player progress in database
            roomService.updatePlayerProgress(
                message.getPlayerId(),
                message.getWpm(),
                message.getAccuracy(),
                message.getProgress()
            );
            
            // Broadcast progress update to all players in the room
            messagingTemplate.convertAndSend(
                "/topic/room/" + message.getRoomId() + "/progress",
                message
            );
            
        } catch (Exception e) {
            log.error("Error updating progress: {}", e.getMessage());
        }
    }
    
    @MessageMapping("/game/start")
    public void startGame(@Payload GameStartMessage message) {
        try {
            log.info("Starting game for room: {}", message.getRoomId());
            
            // Get updated room info
            RoomResponse room = roomService.getRoomById(message.getRoomId())
                    .orElseThrow(() -> new RuntimeException("Room not found"));
            
            // Prepare game start message
            GameStartMessage startMessage = new GameStartMessage();
            startMessage.setRoomId(message.getRoomId());
            startMessage.setTypingText(room.getTypingText());
            startMessage.setTextTitle(room.getTextTitle());
            startMessage.setTextDifficulty(room.getTextDifficulty());
            startMessage.setStartTime(System.currentTimeMillis() + 3000); // 3 second countdown
            
            // Broadcast game start to all players in the room
            messagingTemplate.convertAndSend(
                "/topic/room/" + message.getRoomId() + "/start",
                startMessage
            );
            
        } catch (Exception e) {
            log.error("Error starting game: {}", e.getMessage());
        }
    }
    
    @MessageMapping("/room/join")
    public void playerJoined(@Payload String roomId) {
        try {
            // Get updated room info and broadcast to all players
            RoomResponse room = roomService.getRoomById(roomId)
                    .orElseThrow(() -> new RuntimeException("Room not found"));
            
            messagingTemplate.convertAndSend(
                "/topic/room/" + roomId + "/players",
                room.getPlayers()
            );
            
        } catch (Exception e) {
            log.error("Error handling player join: {}", e.getMessage());
        }
    }
    
    @MessageMapping("/room/leave")
    public void playerLeft(@Payload String playerId) {
        try {
            // Remove player and get updated room info
            roomService.removePlayer(playerId);
            
        } catch (Exception e) {
            log.error("Error handling player leave: {}", e.getMessage());
        }
    }
}
