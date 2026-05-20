package com.travelcopilot.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.HttpEntity;
import org.springframework.http.ResponseEntity;

import java.util.HashMap;
import java.util.Map;
import java.util.List;

@Service
public class GeminiService {

    @Value("${gemini.api.key}")
    private String apiKey;

    private final RestTemplate restTemplate;
    private final String GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

    public GeminiService() {
        this.restTemplate = new RestTemplate();
    }

    public String generateItinerary(String sourceLocation, String destination, int days, String budget, String mood, String transportType) {
        String prompt = String.format(
            "Create a detailed %d-day travel itinerary from %s to %s with a %s budget and a '%s' vibe. " +
            "The preferred transport type is %s. " +
            "Make sure to include the transportation method and cost from the source to the destination as an item in the itinerary. " +
            "Format the response as a JSON object containing two fields: 'correctedDestination' (string, fixing any typos in the given destination name '%s') " +
            "and 'items' (a JSON array of items, where each item has: " +
            "dayNumber (integer), title (string), location (string), cost (number), category (activity, food, transport, hotel), " +
            "startTime (HH:MM string), endTime (HH:MM string), and description (string)).",
            days, sourceLocation, destination, budget, mood, transportType, destination
        );

        return callGeminiApi(prompt);
    }

    public String replanItinerary(String currentPlan, String reason) {
        String prompt = String.format(
            "Given this current travel plan: %s. " +
            "Please replan and optimize it due to this reason: %s. " +
            "Maintain the same JSON object format as requested originally containing 'correctedDestination' and 'items'.",
            currentPlan, reason
        );

        return callGeminiApi(prompt);
    }

    private String callGeminiApi(String prompt) {
        String url = GEMINI_API_URL + "?key=" + apiKey;

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> part = new HashMap<>();
        part.put("text", prompt);

        Map<String, Object> content = new HashMap<>();
        content.put("parts", List.of(part));

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("contents", List.of(content));

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);
            Map<String, Object> body = response.getBody();
            if (body != null && body.containsKey("candidates")) {
                List<Map<String, Object>> candidates = (List<Map<String, Object>>) body.get("candidates");
                if (!candidates.isEmpty()) {
                    Map<String, Object> candidate = candidates.get(0);
                    Map<String, Object> contentMap = (Map<String, Object>) candidate.get("content");
                    List<Map<String, Object>> parts = (List<Map<String, Object>>) contentMap.get("parts");
                    return (String) parts.get(0).get("text");
                }
            }
            return "[]";
        } catch (Exception e) {
            System.err.println("Error calling Gemini API: " + e.getMessage());
            return "[]";
        }
    }
}
