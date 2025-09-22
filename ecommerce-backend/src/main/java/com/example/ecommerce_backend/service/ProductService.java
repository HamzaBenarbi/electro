package com.example.ecommerce_backend.service;

import com.example.ecommerce_backend.entity.Product;
import com.example.ecommerce_backend.dto.ProductSearchDto;
import com.example.ecommerce_backend.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class ProductService {

    @Autowired
    private ProductRepository productRepository;
    @Autowired
    private RestTemplate restTemplate;

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public List<Product> getProductsByCategory(String category) {
        return productRepository.findByCategory(category);
    }

    public Product addProduct(Product product) {
        return productRepository.save(product);
    }

    public Product getProductById(String id) {
        Optional<Product> product = productRepository.findById(id);
        return product.orElse(null);
    }

    public List<Product> searchProducts(String query) {
        String flaskUrl = "http://localhost:5000/api/search?query=" + java.net.URLEncoder.encode(query, java.nio.charset.StandardCharsets.UTF_8);
        ResponseEntity<ProductSearchDto[]> response = restTemplate.exchange(
            flaskUrl,
            HttpMethod.GET,
            null,
            ProductSearchDto[].class
        );
        ProductSearchDto[] body = response.getBody();
        if (body != null) {
            return java.util.Arrays.stream(body)
                    .map(dto -> {
                        Product product = new Product();
                        product.setId(dto.getProduct_id());
                        product.setName(dto.getName());
                        product.setImagePath(dto.getImagePath());
                        product.setPrice(dto.getPrice() != null ? dto.getPrice() : 0.0);       // Par défaut 0.0 si null
                        product.setCategory(dto.getCategory() != null ? dto.getCategory() : ""); // Par défaut chaîne vide
                        product.setRating(dto.getRating() != null ? dto.getRating() : 0.0);     // Par défaut 0.0 si null
                        return product;
                    })
                    .collect(java.util.stream.Collectors.toList());
        }
        return List.of();
    }

    public java.util.Map<String, String> addReview(String productId, String review) {
        java.util.Map<String, String> response = new HashMap<>();
        Optional<Product> productOpt = productRepository.findById(productId);
        if (productOpt.isPresent()) {
            Product product = productOpt.get();
            if (product.getReviews() == null) {
                product.setReviews(new java.util.ArrayList<>());
            }
            product.getReviews().add(review);
            productRepository.save(product);
            response.put("status", "success");
            response.put("reviews", product.getReviews().toString());
        } else {
            response.put("status", "not_found");
        }
        return response;
    }

    public List<Product> getRecommendedProducts(String userId) {
        String flaskUrl = "http://localhost:5000/api/recommendations?user_id=" + java.net.URLEncoder.encode(userId, java.nio.charset.StandardCharsets.UTF_8);
        ResponseEntity<Object> response = restTemplate.exchange(
            flaskUrl,
            HttpMethod.GET,
            null,
            Object.class 
        );
        Object body = response.getBody();
        if (body != null) {
            System.out.println("Raw response from Flask: " + body);
            if (body instanceof Map) {
                Map<String, Object> mapBody = (Map<String, Object>) body;
                if (mapBody.containsKey("error")) {
                    System.out.println("Error from Flask: " + mapBody.get("error"));
                    return List.of();
                }
            }
            if (body instanceof List) {
                List<Map<String, Object>> recommendations = (List<Map<String, Object>>) body;
                return recommendations.stream()
                        .filter(map -> map.containsKey("product_id") && map.containsKey("name") && map.containsKey("imagePath"))
                        .map(map -> {
                            Product product = new Product();
                            product.setId((String) map.get("product_id"));
                            product.setName((String) map.get("name"));
                            product.setImagePath((String) map.get("imagePath"));
                            if (map.containsKey("price")) product.setPrice(((Number) map.get("price")).doubleValue());
                            if (map.containsKey("category")) product.setCategory((String) map.get("category"));
                            if (map.containsKey("rating")) product.setRating(((Number) map.get("rating")).doubleValue());
                            return product;
                        })
                        .collect(Collectors.toList());
            }
        }
        System.out.println("No valid response from Flask");
        return List.of();
    }
} 