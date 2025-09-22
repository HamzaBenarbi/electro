package com.example.ecommerce_backend.controller;

import com.example.ecommerce_backend.dto.LoginRequest;
import com.example.ecommerce_backend.dto.RegisterRequest;
import com.example.ecommerce_backend.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        return ResponseEntity.ok(authService.login(loginRequest));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest registerRequest) {
        return ResponseEntity.ok(authService.register(registerRequest));
    }

    @PostMapping("/addToFavoris/{userId}/{productId}")
    public ResponseEntity<?> addToFavoris(@PathVariable String userId, @PathVariable String productId) {
        return ResponseEntity.ok(authService.addToFavoris(userId, productId));
    }

    @PostMapping("/addToPurchaseHistory/{userId}/{productId}")
    public ResponseEntity<?> addToPurchaseHistory(@PathVariable String userId, @PathVariable String productId) {
        return ResponseEntity.ok(authService.addToPurchaseHistory(userId, productId));
    }

    @PostMapping("/addRating/{userId}/{productId}/{rating}")
    public ResponseEntity<?> addRating(@PathVariable String userId, @PathVariable String productId, @PathVariable double rating) {
        return ResponseEntity.ok(authService.addRating(userId, productId, rating));
    }
    @PostMapping("/addReview/{userId}/{productId}")
    public ResponseEntity<?> addReview(@PathVariable String userId, @PathVariable String productId, @RequestBody Map<String, String> reviewData) {
        String review = reviewData.get("review");
        if (review != null) {
            return ResponseEntity.ok(authService.addReview(userId, productId, review));
        }
        return ResponseEntity.badRequest().body("Review is required");
    }
    
}