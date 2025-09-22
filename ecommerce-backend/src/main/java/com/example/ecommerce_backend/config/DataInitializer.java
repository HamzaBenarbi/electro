package com.example.ecommerce_backend.config;

import com.example.ecommerce_backend.entity.Product;
import com.example.ecommerce_backend.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.Collections;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private ProductService productService;

    @Override
    public void run(String... args) throws Exception {
        
        if (productService.getAllProducts().isEmpty()) {
            productService.addProduct(new Product("Laptop Model 1", "Laptops", 980.00, 990.00, true, true, "./assets/img/product01.png", Arrays.asList("Great laptop!", "Good value"), "A powerful laptop with Full HD display",4));
            productService.addProduct(new Product("Smartphone Model 1", "Smartphones", 699.00, 799.00, false, false, "./assets/img/product02.png", Collections.emptyList(), "A high-performance smartphone",4));
            productService.addProduct(new Product("Camera Model 1", "Cameras", 1200.00, 1300.00, true, false, "./assets/img/product03.png", Arrays.asList("Excellent quality!"), "A professional-grade camera",4.5));
        }
    }
}