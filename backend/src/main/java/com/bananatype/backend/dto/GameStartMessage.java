package com.bananatype.backend.dto;

import lombok.Data;

@Data
public class GameStartMessage {
    private String roomId;
    private String typingText;
    private String textTitle;
    private String textDifficulty;
    private long startTime;
    private int countdownSeconds = 3;
}
