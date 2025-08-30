package com.bananatype.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class JoinRoomRequest {
    
    @NotBlank(message = "Room ID is required")
    private String roomId;
    
    @NotBlank(message = "Player name is required")
    @Size(max = 50, message = "Player name must be less than 50 characters")
    private String playerName;
    
    private String password;
}
