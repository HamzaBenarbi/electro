package com.example.ecommerce_backend.controller;

import com.example.ecommerce_backend.entity.Product;
import com.example.ecommerce_backend.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    @Autowired
    private ProductService productService;

    @GetMapping
    public ResponseEntity<List<Product>> getAllProducts() {
        return ResponseEntity.ok(productService.getAllProducts());
    }

    @GetMapping("/category/{category}")
    public ResponseEntity<List<Product>> getProductsByCategory(@PathVariable String category) {
        return ResponseEntity.ok(productService.getProductsByCategory(category));
    }

    @PostMapping
    public ResponseEntity<List<Product>> addProducts(@RequestBody List<Product> products) {
        List<Product> savedProducts = products.stream().map(productService::addProduct).toList();
        return ResponseEntity.ok(savedProducts);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Product> getProductById(@PathVariable String id) {
        Product product = productService.getProductById(id);
        return product != null ? ResponseEntity.ok(product) : ResponseEntity.notFound().build();
    }

    @GetMapping("/search")
    public ResponseEntity<List<Product>> searchProducts(@RequestParam String query) {
        return ResponseEntity.ok(productService.searchProducts(query));
    }

    @PostMapping("/addReview/{productId}")
    public ResponseEntity<?> addReview(@PathVariable String productId, @RequestBody Map<String, String> reviewData) {
        String review = reviewData.get("review");
        if (review != null && !review.trim().isEmpty()) {
            return ResponseEntity.ok(productService.addReview(productId, review));
        }
        return ResponseEntity.badRequest().body("Review is required and cannot be empty");
    }

    @GetMapping("/recommendations")
    public ResponseEntity<List<Product>> getRecommendations(@RequestParam String userId) {
        return ResponseEntity.ok(productService.getRecommendedProducts(userId));
    }
}