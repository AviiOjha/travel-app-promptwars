package com.travelcopilot.backend.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.travelcopilot.backend.dto.TripRequest;
import com.travelcopilot.backend.model.ItineraryItem;
import com.travelcopilot.backend.model.Trip;
import com.travelcopilot.backend.model.User;
import com.travelcopilot.backend.repository.ItineraryItemRepository;
import com.travelcopilot.backend.repository.TripRepository;
import com.travelcopilot.backend.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class TripService {

    private final TripRepository tripRepository;
    private final UserRepository userRepository;
    private final ItineraryItemRepository itineraryItemRepository;
    private final GeminiService geminiService;
    private final ObjectMapper objectMapper;

    public TripService(TripRepository tripRepository, UserRepository userRepository, 
                       ItineraryItemRepository itineraryItemRepository, GeminiService geminiService) {
        this.tripRepository = tripRepository;
        this.userRepository = userRepository;
        this.itineraryItemRepository = itineraryItemRepository;
        this.geminiService = geminiService;
        this.objectMapper = new ObjectMapper();
        this.objectMapper.findAndRegisterModules(); // Register modules for Java 8 date/time
    }

    public Trip createTripAndGenerateItinerary(TripRequest request) {
        // Fetch mock user if exists or create one (for demo purposes)
        User user = userRepository.findById(request.getUserId()).orElseGet(() -> {
            User newUser = new User();
            newUser.setName("Test User");
            newUser.setEmail("test@example.com");
            newUser.setPassword("password123");
            return userRepository.save(newUser);
        });

        Trip trip = new Trip();
        trip.setUser(user);
        trip.setSourceLocation(request.getSourceLocation());
        trip.setDestination(request.getDestination());
        trip.setTransportType(request.getTransportType());
        trip.setBudget(request.getBudget());
        trip.setMood(request.getMood());
        trip.setStartDate(LocalDate.now());
        trip.setEndDate(LocalDate.now().plusDays(request.getDays()));

        // Save initial trip
        trip = tripRepository.save(trip);

        // Call Gemini API
        String generatedItineraryJson = geminiService.generateItinerary(
            request.getSourceLocation(), request.getDestination(), request.getDays(), 
            request.getBudget(), request.getMood(), request.getTransportType()
        );
        
        System.out.println("Generated Itinerary from Gemini: \n" + generatedItineraryJson);

        try {
            // Clean up the JSON if Gemini wraps it in markdown like ```json ... ```
            String cleanJson = generatedItineraryJson.replaceAll("```json", "").replaceAll("```", "").trim();
            
            JsonNode rootNode = objectMapper.readTree(cleanJson);
            
            // Fix typo in destination if available
            String correctedDest = rootNode.path("correctedDestination").asText(null);
            if (correctedDest != null && !correctedDest.trim().isEmpty()) {
                trip.setDestination(correctedDest);
            }
            
            JsonNode itemsNode = rootNode.path("items");
            List<ItineraryItem> items = objectMapper.readValue(itemsNode.traverse(), new TypeReference<List<ItineraryItem>>() {});
            
            for (ItineraryItem item : items) {
                item.setTrip(trip);
                itineraryItemRepository.save(item);
            }
            trip.setItineraryItems(items);
        } catch (Exception e) {
            System.err.println("Failed to parse or save itinerary items: " + e.getMessage());
        }

        return trip;
    }

    public List<Trip> getUserTrips(Long userId) {
        return tripRepository.findByUserId(userId);
    }

    @org.springframework.transaction.annotation.Transactional
    public Trip optimizeTripCosts(Long tripId) {
        Trip trip = tripRepository.findById(tripId).orElseThrow(() -> new RuntimeException("Trip not found"));
        
        String currentPlan = "";
        try {
            currentPlan = objectMapper.writeValueAsString(trip.getItineraryItems());
        } catch (Exception e) {
            System.err.println("Failed to serialize current itinerary: " + e.getMessage());
            return trip;
        }

        String reason = "Optimize costs for every activity in this itinerary. Radically reduce the budget for every activity by cutting short or removing non-essential experiences that are not important. If only essentials are present, do your best to find cheaper alternatives. Maintain the same JSON structure. Return exactly the same JSON array format with updated titles, costs, and descriptions.";
        
        String newPlanJson = geminiService.replanItinerary(currentPlan, reason);
        System.out.println("Optimized Itinerary from Gemini: \n" + newPlanJson);
        
        try {
            String cleanJson = newPlanJson.replaceAll("```json", "").replaceAll("```", "").trim();
            
            JsonNode rootNode = objectMapper.readTree(cleanJson);
            
            String correctedDest = rootNode.path("correctedDestination").asText(null);
            if (correctedDest != null && !correctedDest.trim().isEmpty()) {
                trip.setDestination(correctedDest);
            }
            
            JsonNode itemsNode = rootNode.path("items");
            List<ItineraryItem> newItems = objectMapper.readValue(itemsNode.traverse(), new TypeReference<List<ItineraryItem>>() {});
            
            itineraryItemRepository.deleteAll(trip.getItineraryItems());
            trip.getItineraryItems().clear();
            
            for (ItineraryItem item : newItems) {
                item.setTrip(trip);
                itineraryItemRepository.save(item);
            }
            trip.getItineraryItems().addAll(newItems);
            trip = tripRepository.save(trip);
        } catch (Exception e) {
            System.err.println("Failed to parse or save optimized itinerary items: " + e.getMessage());
        }
        
        return trip;
    }
}
