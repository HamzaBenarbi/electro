package com.example.ecommerce_backend.service;

import com.example.ecommerce_backend.dto.LoginRequest;
import com.example.ecommerce_backend.dto.RegisterRequest;
import com.example.ecommerce_backend.entity.User;
import com.example.ecommerce_backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.List;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    public Map<String, Object> login(LoginRequest loginRequest) {
        Map<String, Object> response = new HashMap<>();
        Optional<User> userOpt = userRepository.findByEmail(loginRequest.getEmail())
                .filter(u -> u.getPassword().equals(loginRequest.getPassword()));
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            response.put("status", "success");
            response.put("name", user.getName());
            response.put("id", user.getId());
        } else {
            response.put("status", "error");
        }
        return response;
    }

    public Map<String, Object> register(RegisterRequest registerRequest) {
        Map<String, Object> response = new HashMap<>();
        User user = new User();
        user.setName(registerRequest.getName());
        user.setEmail(registerRequest.getEmail());
        user.setPassword(registerRequest.getPassword());
        user = userRepository.save(user);
        response.put("status", "success");
        response.put("name", user.getName());
        response.put("id", user.getId());
        return response;
    }

    public Map<String, String> addToFavoris(String userId, String productId) {
        Map<String, String> response = new HashMap<>();
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (user.getFavoris() == null) {
                user.setFavoris(new ArrayList<>());
            }
            if (!user.getFavoris().contains(productId)) {
                user.getFavoris().add(productId);
                userRepository.save(user);
            }
            response.put("status", "success");
            response.put("favoris", user.getFavoris().toString());
        } else {
            response.put("status", "not_found");
        }
        return response;
    }


    public Map<String, String> addToPurchaseHistory(String userId, String productId) {
        Map<String, String> response = new HashMap<>();
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (user.getHistoriqueAchat() == null) {
                user.setHistoriqueAchat(new ArrayList<>());
            }
            if (!user.getHistoriqueAchat().contains(productId)) {
                user.getHistoriqueAchat().add(productId);
                userRepository.save(user);
            }
            response.put("status", "success");
            response.put("historiqueAchat", user.getHistoriqueAchat().toString());
        } else {
            response.put("status", "not_found");
        }
        return response;
    }

public Map<String, String> addRating(String userId, String productId, double rating) {
        Map<String, String> response = new HashMap<>();
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (user.getRatings() == null) {
                user.setRatings(new ArrayList<>());
            }
     
            boolean ratingExists = false;
            for (List<String> ratingPair : user.getRatings()) {
                if (ratingPair.get(0).equals(productId)) {
                    ratingPair.set(1, String.valueOf(rating)); 
                    ratingExists = true;
                    break;
                }
            }
            
            if (!ratingExists) {
                List<String> newRating = new ArrayList<>();
                newRating.add(productId);
                newRating.add(String.valueOf(rating));
                user.getRatings().add(newRating);
            }
            userRepository.save(user);
            response.put("status", "success");
            response.put("ratings", user.getRatings().toString());
        } else {
            response.put("status", "not_found");
        }
        return response;
    }

    public Map<String, String> addReview(String userId, String productId, String review) {
        Map<String, String> response = new HashMap<>();
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (user.getReviews() == null) {
                user.setReviews(new ArrayList<>());
            }
            
            boolean reviewExists = false;
            for (List<String> reviewPair : user.getReviews()) {
                if (reviewPair.get(0).equals(productId)) {
                    reviewPair.set(1, review); 
                    reviewExists = true;
                    break;
                }
            }
     
            if (!reviewExists) {
                List<String> newReview = new ArrayList<>();
                newReview.add(productId);
                newReview.add(review);
                user.getReviews().add(newReview);
            }
            userRepository.save(user);
            response.put("status", "success");
            response.put("reviews", user.getReviews().toString());
        } else {
            response.put("status", "not_found");
        }
        return response;
    }
}