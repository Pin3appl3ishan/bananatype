package com.bananatype.backend.controller;

import com.bananatype.backend.dto.*;
import com.bananatype.backend.dto.ReconnectRequest;
import com.bananatype.backend.service.RoomService;
import com.bananatype.backend.service.TextService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rooms")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
public class RoomController {
    
    private final RoomService roomService;
    private final TextService textService;
    
    @PostMapping("/create")
    public ResponseEntity<RoomResponse> createRoom(@Valid @RequestBody CreateRoomRequest request) {
        try {
            RoomResponse room = roomService.createRoom(request);
            return ResponseEntity.ok(room);
        } catch (Exception e) {
            log.error("Error creating room: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PostMapping("/join")
    public ResponseEntity<RoomResponse> joinRoom(@Valid @RequestBody JoinRoomRequest request) {
        try {
            RoomResponse room = roomService.joinRoom(request);
            return ResponseEntity.ok(room);
        } catch (Exception e) {
            log.error("Error joining room: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PostMapping("/reconnect")
    public ResponseEntity<RoomResponse> reconnectToRoom(@Valid @RequestBody ReconnectRequest request) {
        try {
            RoomResponse room = roomService.reconnectPlayer(request);
            return ResponseEntity.ok(room);
        } catch (Exception e) {
            log.error("Error reconnecting to room: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/{roomId}")
    public ResponseEntity<RoomResponse> getRoom(@PathVariable String roomId) {
        return roomService.getRoomById(roomId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/available")
    public ResponseEntity<List<RoomResponse>> getAvailableRooms() {
        List<RoomResponse> rooms = roomService.getAvailableRooms();
        return ResponseEntity.ok(rooms);
    }
    
    @PostMapping("/{roomId}/start")
    public ResponseEntity<RoomResponse> startGame(
            @PathVariable String roomId,
            @RequestParam String playerId) {
        try {
            RoomResponse room = roomService.startGame(roomId, playerId);
            return ResponseEntity.ok(room);
        } catch (Exception e) {
            log.error("Error starting game: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PostMapping("/{roomId}/activate")
    public ResponseEntity<RoomResponse> activateGame(
            @PathVariable String roomId,
            @RequestParam String playerId) {
        try {
            RoomResponse room = roomService.activateGame(roomId, playerId);
            return ResponseEntity.ok(room);
        } catch (Exception e) {
            log.error("Error activating game: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        }
    }
    
    @DeleteMapping("/players/{playerId}")
    public ResponseEntity<Void> removePlayer(@PathVariable String playerId) {
        try {
            roomService.removePlayer(playerId);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            log.error("Error removing player: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/text/random")
    public ResponseEntity<TextService.TypingText> getRandomText(
            @RequestParam(defaultValue = "medium") String difficulty,
            @RequestParam(defaultValue = "35") int wordCount) {
        try {
            TextService.TypingText text = textService.getTextByLength(wordCount, difficulty);
            return ResponseEntity.ok(text);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/words")
    public ResponseEntity<List<String>> getWords(
            @RequestParam(defaultValue = "medium") String difficulty,
            @RequestParam(defaultValue = "1") int minLength,
            @RequestParam(defaultValue = "15") int maxLength) {
        try {
            List<String> words = textService.getWordsByLength(difficulty, minLength, maxLength);
            return ResponseEntity.ok(words);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/words/all")
    public ResponseEntity<List<String>> getAllWords(
            @RequestParam(defaultValue = "medium") String difficulty) {
        try {
            List<String> words = textService.getAllWords(difficulty);
            return ResponseEntity.ok(words);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/words/counts")
    public ResponseEntity<Map<String, Integer>> getWordCounts() {
        try {
            Map<String, Integer> counts = textService.getWordCounts();
            return ResponseEntity.ok(counts);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
