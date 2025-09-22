package com.example.ecommerce_backend.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.List; 

@Document(collection = "users")
public class User {
    @Id
    private String id;
    private String name;
    private String email;
    private String password;
    private List<String> favoris; 
    private List<String> historiqueAchat; 
    private List<List<String>> ratings; 
    private List<List<String>> reviews;
    public User() {}

    public User(String name, String email, String password, List<String> favoris, List<String> historiqueAchat, List<List<String>> ratings, List<List<String>> reviews) {
        this.name = name;
        this.email = email;
        this.password = password;
        this.favoris = favoris;
        this.historiqueAchat = historiqueAchat;
        this.ratings = ratings;
        this.reviews = reviews;
    }


    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public List<String> getFavoris() { return favoris; }
    public void setFavoris(List<String> favoris) { this.favoris = favoris; }
    public List<String> getHistoriqueAchat() { return historiqueAchat; }
    public void setHistoriqueAchat(List<String> historiqueAchat) { this.historiqueAchat = historiqueAchat; }
    public List<List<String>> getRatings() { return ratings; } 
    public void setRatings(List<List<String>> ratings) { this.ratings = ratings; } 
    public List<List<String>> getReviews() { return reviews; } 
    public void setReviews(List<List<String>> reviews) { this.reviews = reviews; } 
}