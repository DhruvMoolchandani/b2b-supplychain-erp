package com.company.erp.service;

import com.company.erp.entity.Order;
import com.company.erp.repository.OrderRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private InventoryService inventoryService;

    @InjectMocks
    private OrderService orderService;

    private Order pendingOrder;

    @BeforeEach
    public void setup() {
        pendingOrder = new Order();
        pendingOrder.setId(1L);
        pendingOrder.setStatus("PENDING");
        pendingOrder.setMetadata(Map.of("productId", 100, "quantity", 5));
    }

    @Test
    public void testApproveOrder_WithSufficientStock() {
        when(orderRepository.findById(1L)).thenReturn(Optional.of(pendingOrder));
        when(inventoryService.checkStock(100L, 5)).thenReturn(true);
        when(orderRepository.save(any(Order.class))).thenReturn(pendingOrder);

        Order result = orderService.updateOrderStatus(1L, "APPROVED");

        assertEquals("APPROVED", result.getStatus());
        verify(inventoryService, times(1)).updateStock(100L, -5);
        verify(orderRepository, times(1)).save(pendingOrder);
    }

    @Test
    public void testApproveOrder_WithInsufficientStock() {
        when(orderRepository.findById(1L)).thenReturn(Optional.of(pendingOrder));
        when(inventoryService.checkStock(100L, 5)).thenReturn(false);
        when(orderRepository.save(any(Order.class))).thenReturn(pendingOrder);

        Order result = orderService.updateOrderStatus(1L, "APPROVED");

        assertEquals("BACKORDERED", result.getStatus());
        verify(inventoryService, never()).updateStock(anyLong(), anyInt());
        verify(orderRepository, times(1)).save(pendingOrder);
    }
}
