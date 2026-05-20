package com.travelcopilot.backend.controller;

import com.travelcopilot.backend.dto.TripRequest;
import com.travelcopilot.backend.model.Trip;
import com.travelcopilot.backend.service.TripService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trips")
@CrossOrigin(origins = "*") // Allow all for production flexibility, or specify https://travel-frontend-790369122151.us-central1.run.app
public class TripController {

    private final TripService tripService;

    public TripController(TripService tripService) {
        this.tripService = tripService;
    }

    @PostMapping("/generate")
    public ResponseEntity<Trip> generateTrip(@RequestBody TripRequest request) {
        // For local testing, ensure we pass a userId
        if(request.getUserId() == null) request.setUserId(1L);
        Trip trip = tripService.createTripAndGenerateItinerary(request);
        return ResponseEntity.ok(trip);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Trip>> getUserTrips(@PathVariable Long userId) {
        return ResponseEntity.ok(tripService.getUserTrips(userId));
    }

    @PostMapping("/{tripId}/optimize")
    public ResponseEntity<Trip> optimizeTrip(@PathVariable Long tripId) {
        Trip optimizedTrip = tripService.optimizeTripCosts(tripId);
        return ResponseEntity.ok(optimizedTrip);
    }
}
