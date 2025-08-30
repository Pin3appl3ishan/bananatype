package com.bananatype.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CreateRoomRequest {
    
    @NotBlank(message = "Room name is required")
    @Size(max = 100, message = "Room name must be less than 100 characters")
    private String name;
    
    @Size(max = 255, message = "Password must be less than 255 characters")
    private String password;
    
    @NotBlank(message = "Player name is required")
    @Size(max = 50, message = "Player name must be less than 50 characters")
    private String playerName;
    
    private Integer maxPlayers = 10;
}
