package com.bananatype.backend.dto;

import lombok.Data;

@Data
public class ProgressUpdateMessage {
    private String playerId;
    private String roomId;
    private double wpm;
    private double accuracy;
    private int progress;
    private boolean isFinished;
}
