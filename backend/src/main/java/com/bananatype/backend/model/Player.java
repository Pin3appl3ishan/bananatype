package com.bananatype.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "players")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Player {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(unique = true, nullable = false)
    private String playerId;
    
    @NotBlank(message = "Player name is required")
    @Size(max = 50, message = "Player name must be less than 50 characters")
    @Column(nullable = false, length = 50)
    private String name;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "room_id", nullable = false)
    private Room room;
    
    @Column(nullable = false)
    private Double wpm = 0.0;
    
    @Column(nullable = false)
    private Double accuracy = 100.0;
    
    @Column(nullable = false)
    private Integer progress = 0; // Characters typed
    
    @Column(nullable = false)
    private Boolean isFinished = false;
    
    @Column(name = "joined_at", nullable = false)
    private LocalDateTime joinedAt = LocalDateTime.now();
    
    @Column(name = "finished_at")
    private LocalDateTime finishedAt;
    
    @Column(name = "final_wpm")
    private Double finalWpm;
    
    @Column(name = "final_accuracy")
    private Double finalAccuracy;
    
    @Column(name = "completion_time")
    private Long completionTimeMs; // Time taken to complete in milliseconds
    
    @Column(name = "is_connected")
    private Boolean isConnected = true;
    
    public void updateStats(double wpm, double accuracy, int progress) {
        this.wpm = wpm;
        this.accuracy = accuracy;
        this.progress = progress;
    }
    
    public void finish(double finalWpm, double finalAccuracy, long completionTimeMs) {
        this.isFinished = true;
        this.finalWpm = finalWpm;
        this.finalAccuracy = finalAccuracy;
        this.completionTimeMs = completionTimeMs;
        this.finishedAt = LocalDateTime.now();
    }
    
    public Double getProgressPercentage(int totalTextLength) {
        if (totalTextLength == 0) return 0.0;
        return (double) progress / totalTextLength * 100.0;
    }
}
