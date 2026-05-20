package com.travelcopilot.backend.dto;

import lombok.Data;

@Data
public class TripRequest {
    private Long userId;
    private String sourceLocation;
    private String destination;
    private int days;
    private String budget;
    private String mood;
    private String transportType;
}
