package com.company.erp.controller;

import com.company.erp.entity.Product;
import com.company.erp.service.InventoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/inventory")
@CrossOrigin(origins = "*") // For local development simplicity
public class InventoryController {

    @Autowired
    private InventoryService inventoryService;

    @PostMapping("/{productId}/stock")
    public Product updateStock(@PathVariable Long productId, @RequestBody Map<String, Integer> request) {
        int quantityChange = request.getOrDefault("quantityChange", 0);
        return inventoryService.updateStock(productId, quantityChange);
    }

    @GetMapping
    public List<Product> getAllProducts() {
        return inventoryService.getAllProducts();
    }
}
