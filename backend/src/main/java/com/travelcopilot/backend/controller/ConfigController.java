package com.travelcopilot.backend.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/config")
@CrossOrigin(origins = "*")
public class ConfigController {

    @Value("${google.maps.api.key}")
    private String googleMapsApiKey;

    @Value("${openweather.api.key}")
    private String openWeatherApiKey;

    @GetMapping("/keys")
    public ResponseEntity<Map<String, String>> getApiKeys() {
        Map<String, String> keys = new HashMap<>();
        keys.put("googleMaps", googleMapsApiKey);
        keys.put("openWeather", openWeatherApiKey);
        return ResponseEntity.ok(keys);
    }
}
