package com.company.erp.service;

import com.company.erp.entity.Order;
import com.company.erp.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class OrderService {
    
    @Autowired
    private OrderRepository orderRepository;
    
    @Autowired
    private InventoryService inventoryService;

    @Transactional
    public Order createOrder(Order order) {
        order.setStatus("PENDING");
        return orderRepository.save(order);
    }

    @Transactional
    public Order updateOrderStatus(Long orderId, String newStatus) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new RuntimeException("Order not found"));
            
        // State Machine transition to APPROVED
        if ("APPROVED".equals(newStatus) && "PENDING".equals(order.getStatus())) {
            Map<String, Object> metadata = order.getMetadata();
            if (metadata != null && metadata.containsKey("productId") && metadata.containsKey("quantity")) {
                Long productId = Long.valueOf(metadata.get("productId").toString());
                int quantity = Integer.parseInt(metadata.get("quantity").toString());
                
                if (!inventoryService.checkStock(productId, quantity)) {
                    order.setStatus("BACKORDERED");
                    return orderRepository.save(order);
                }
                inventoryService.updateStock(productId, -quantity);
            }
        }
        
        order.setStatus(newStatus);
        return orderRepository.save(order);
    }

    @Transactional(readOnly = true)
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }
}
