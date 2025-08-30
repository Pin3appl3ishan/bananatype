package com.bananatype.backend.dto;

import com.bananatype.backend.model.Player;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class PlayerResponse {
    
    private String playerId;
    private String name;
    private Double wpm;
    private Double accuracy;
    private Integer progress;
    private Boolean isFinished;
    private LocalDateTime joinedAt;
    private LocalDateTime finishedAt;
    private Double finalWpm;
    private Double finalAccuracy;
    private Long completionTimeMs;
    private Boolean isConnected;
    private Boolean isHost;
    private Double progressPercentage;
    
    public static PlayerResponse fromEntity(Player player) {
        PlayerResponse response = new PlayerResponse();
        response.setPlayerId(player.getPlayerId());
        response.setName(player.getName());
        response.setWpm(player.getWpm());
        response.setAccuracy(player.getAccuracy());
        response.setProgress(player.getProgress());
        response.setIsFinished(player.getIsFinished());
        response.setJoinedAt(player.getJoinedAt());
        response.setFinishedAt(player.getFinishedAt());
        response.setFinalWpm(player.getFinalWpm());
        response.setFinalAccuracy(player.getFinalAccuracy());
        response.setCompletionTimeMs(player.getCompletionTimeMs());
        response.setIsConnected(player.getIsConnected());
        
        // Set isHost based on room's hostId
        if (player.getRoom() != null) {
            response.setIsHost(player.getRoom().getHostId().equals(player.getPlayerId()));
        } else {
            response.setIsHost(false);
        }
        
        // Calculate progress percentage if room has text
        if (player.getRoom() != null && player.getRoom().getTypingText() != null) {
            response.setProgressPercentage(player.getProgressPercentage(player.getRoom().getTypingText().length()));
        }
        
        return response;
    }
}
