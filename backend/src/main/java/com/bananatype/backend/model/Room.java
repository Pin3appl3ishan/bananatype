package com.bananatype.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "rooms")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Room {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(unique = true, nullable = false, length = 8)
    private String roomId;
    
    @NotBlank(message = "Room name is required")
    @Size(max = 100, message = "Room name must be less than 100 characters")
    @Column(nullable = false, length = 100)
    private String name;
    
    @Column(length = 255)
    private String password;
    
    @Column(nullable = false)
    private String hostId;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RoomStatus status = RoomStatus.WAITING;
    
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
    
    @Column(name = "started_at")
    private LocalDateTime startedAt;
    
    @Column(name = "ended_at")
    private LocalDateTime endedAt;
    
    @Column(columnDefinition = "TEXT")
    private String typingText;
    
    @Column(name = "text_title")
    private String textTitle;
    
    @Column(name = "text_difficulty")
    private String textDifficulty;
    
    @Column(name = "max_players")
    private Integer maxPlayers = 10;
    
    @OneToMany(mappedBy = "room", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Player> players = new ArrayList<>();
    
    public enum RoomStatus {
        WAITING,    // Waiting for players
        STARTING,   // Countdown started
        ACTIVE,     // Game in progress
        FINISHED    // Game completed
    }
    
    public boolean isPasswordProtected() {
        return password != null && !password.trim().isEmpty();
    }
    
    public boolean canJoin() {
        return status == RoomStatus.WAITING && players.size() < maxPlayers;
    }
    
    public boolean isHost(String playerId) {
        return hostId.equals(playerId);
    }
}
