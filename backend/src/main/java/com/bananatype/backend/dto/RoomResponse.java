package com.bananatype.backend.dto;

import com.bananatype.backend.model.Room;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Data
public class RoomResponse {
    
    private String roomId;
    private String name;
    private boolean passwordProtected;
    private String hostId;
    private Room.RoomStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime startedAt;
    private String typingText;
    private String textTitle;
    private String textDifficulty;
    private Integer maxPlayers;
    private List<PlayerResponse> players;
    
    public static RoomResponse fromEntity(Room room) {
        RoomResponse response = new RoomResponse();
        response.setRoomId(room.getRoomId());
        response.setName(room.getName());
        response.setPasswordProtected(room.isPasswordProtected());
        response.setHostId(room.getHostId());
        response.setStatus(room.getStatus());
        response.setCreatedAt(room.getCreatedAt());
        response.setStartedAt(room.getStartedAt());
        response.setTypingText(room.getTypingText());
        response.setTextTitle(room.getTextTitle());
        response.setTextDifficulty(room.getTextDifficulty());
        response.setMaxPlayers(room.getMaxPlayers());
        response.setPlayers(room.getPlayers().stream()
                .map(PlayerResponse::fromEntity)
                .collect(Collectors.toList()));
        return response;
    }
}
