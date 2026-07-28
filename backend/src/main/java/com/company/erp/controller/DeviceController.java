package com.company.erp.controller;

import com.company.erp.dto.*;
import com.company.erp.service.DeviceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/devices")
@CrossOrigin(origins = "*")
public class DeviceController {

    @Autowired
    private DeviceService deviceService;

    @PostMapping("/manufacture")
    public List<DeviceResponse> manufacture(@RequestHeader("X-Role") String role, @RequestBody ManufactureRequest request) {
        if (!"FACTORY_MANAGER".equals(role)) throw new RuntimeException("Unauthorized");
        return deviceService.manufacture(request, role);
    }

    @PostMapping("/{id}/ship")
    public DeviceResponse ship(@RequestHeader("X-Role") String role, @PathVariable Long id, @RequestBody ShipRequest request) {
        if (!"LOGISTICS_COORDINATOR".equals(role)) throw new RuntimeException("Unauthorized");
        return deviceService.ship(id, request, role);
    }

    @PostMapping("/{id}/receive")
    public DeviceResponse receive(@RequestHeader("X-Role") String role, @PathVariable Long id, @RequestBody ReceiveRequest request) {
        if (!"STORE_MANAGER".equals(role)) throw new RuntimeException("Unauthorized");
        return deviceService.receive(id, request, role);
    }

    @PostMapping("/{id}/sell")
    public DeviceResponse sell(@RequestHeader("X-Role") String role, @PathVariable Long id, @RequestBody SellRequest request) {
        if (!"STORE_MANAGER".equals(role)) throw new RuntimeException("Unauthorized");
        return deviceService.sell(id, request, role);
    }

    @GetMapping
    public List<DeviceResponse> getAllDevices(@RequestHeader("X-Role") String role) {
        return deviceService.getAllDevices(role);
    }
}
