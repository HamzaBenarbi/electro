package com.example.ecommerce_backend.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.List;

@Document(collection = "products")
public class Product {
    @Id
    private String id;
    private String name;
    private String category;
    private double price;
    private double oldPrice;
    private boolean isNew;
    private boolean isSale;
    private String imagePath; 
    private List<String> reviews;
    private String description; 
    private double rating;
    public Product() {}

    public Product(String name, String category, double price, double oldPrice, boolean isNew, boolean isSale, String imagePath, List<String> reviews, String description,double rating) {
        this.name = name;
        this.category = category;
        this.price = price;
        this.oldPrice = oldPrice;
        this.isNew = isNew;
        this.isSale = isSale;
        this.imagePath = imagePath;
        this.reviews = reviews;
        this.description = description;
        this.rating = rating;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public double getPrice() { return price; }
    public void setPrice(double price) { this.price = price; }
    public double getOldPrice() { return oldPrice; }
    public void setOldPrice(double oldPrice) { this.oldPrice = oldPrice; }
    public boolean isNew() { return isNew; }
    public void setNew(boolean isNew) { this.isNew = isNew; }
    public boolean isSale() { return isSale; }
    public void setSale(boolean isSale) { this.isSale = isSale; }
    public String getImagePath() { return imagePath; }
    public void setImagePath(String imagePath) { this.imagePath = imagePath; }
    public List<String> getReviews() { return reviews; }
    public void setReviews(List<String> reviews) { this.reviews = reviews; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
     public double getRating() { return rating; }
    public void setRating(double rating) { this.rating = rating; }
}