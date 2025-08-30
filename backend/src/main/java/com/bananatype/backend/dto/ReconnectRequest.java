package com.bananatype.backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ReconnectRequest {
    
    @NotBlank(message = "Room ID is required")
    private String roomId;
    
    @NotBlank(message = "Player ID is required")
    private String playerId;
    
    @NotBlank(message = "Player name is required")
    private String playerName;
}

