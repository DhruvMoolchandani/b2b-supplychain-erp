package com.company.erp.service;

import com.company.erp.dto.*;
import com.company.erp.entity.*;
import com.company.erp.repository.DeviceEventRepository;
import com.company.erp.repository.DeviceRepository;
import com.company.erp.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class DeviceService {

    @Autowired
    private DeviceRepository deviceRepository;

    @Autowired
    private DeviceEventRepository deviceEventRepository;

    @Autowired
    private ProductRepository productRepository;

    @Transactional
    public List<DeviceResponse> manufacture(ManufactureRequest request, String role) {
        Product product = null;
        if (request.getProductId() != null) {
            product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found"));
        }

        int quantity = request.getQuantity() != null && request.getQuantity() > 0 ? request.getQuantity() : 1;
        Long tenantId = com.company.erp.config.TenantContext.getCurrentTenant();
        long currentCount = deviceRepository.count();

        List<DeviceResponse> responses = new java.util.ArrayList<>();

        for (int i = 0; i < quantity; i++) {
            currentCount++;
            String serialNumber = String.format("TENANT%d-PROD-%04d", tenantId != null ? tenantId : 0, currentCount);

            Device device = new Device();
            device.setSerialNumber(serialNumber);
            device.setProduct(product);
            device.setStatus(DeviceStatus.MANUFACTURED);
            device.setManufacturingSpecs(request.getManufacturingSpecs());
            deviceRepository.save(device);

            createEvent(device.getSerialNumber(), DeviceAction.CREATED, role, request.getManufacturingSpecs());

            responses.add(mapToResponse(device, role));
        }

        return responses;
    }

    @Transactional
    public DeviceResponse ship(Long id, ShipRequest request, String role) {
        Device device = deviceRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Device not found"));
        
        device.setStatus(DeviceStatus.IN_TRANSIT);
        device.setLogisticsInfo(request.getLogisticsInfo());
        deviceRepository.save(device);

        createEvent(device.getSerialNumber(), DeviceAction.SHIPPED, role, request.getLogisticsInfo());

        return mapToResponse(device, role);
    }

    @Transactional
    public DeviceResponse receive(Long id, ReceiveRequest request, String role) {
        Device device = deviceRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Device not found"));
        
        device.setStatus(DeviceStatus.IN_STORE);
        device.setRetailInfo(request.getRetailInfo());
        deviceRepository.save(device);

        createEvent(device.getSerialNumber(), DeviceAction.RECEIVED, role, request.getRetailInfo());

        return mapToResponse(device, role);
    }

    @Transactional
    public DeviceResponse sell(Long id, SellRequest request, String role) {
        Device device = deviceRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Device not found"));
        
        device.setStatus(DeviceStatus.SOLD);
        device.setCustomerInfo(request.getCustomerInfo());
        deviceRepository.save(device);

        createEvent(device.getSerialNumber(), DeviceAction.SOLD, role, request.getCustomerInfo());

        return mapToResponse(device, role);
    }

    public List<DeviceResponse> getAllDevices(String role) {
        return deviceRepository.findAll().stream()
            .map(device -> mapToResponse(device, role))
            .collect(Collectors.toList());
    }

    private void createEvent(String serialNumber, DeviceAction action, String role, java.util.Map<String, Object> metadata) {
        DeviceEvent event = new DeviceEvent();
        event.setDeviceSerialNumber(serialNumber);
        event.setAction(action);
        event.setPerformedByRole(role);
        event.setTimestamp(LocalDateTime.now());
        event.setMetadata(metadata);
        deviceEventRepository.save(event);
    }

    private DeviceResponse mapToResponse(Device device, String role) {
        DeviceResponse response = new DeviceResponse();
        response.setId(device.getId());
        response.setSerialNumber(device.getSerialNumber());
        if (device.getProduct() != null) {
            response.setProductName(device.getProduct().getName());
        }
        response.setStatus(device.getStatus());

        // Abstraction Layer Logic
        if ("FACTORY_MANAGER".equals(role) || "REGIONAL_AUDITOR".equals(role)) {
            response.setManufacturingSpecs(device.getManufacturingSpecs());
        }
        if ("LOGISTICS_COORDINATOR".equals(role) || "REGIONAL_AUDITOR".equals(role)) {
            response.setLogisticsInfo(device.getLogisticsInfo());
        }
        if ("STORE_MANAGER".equals(role) || "REGIONAL_AUDITOR".equals(role)) {
            response.setRetailInfo(device.getRetailInfo());
            if (device.getStatus() == DeviceStatus.SOLD) {
                response.setCustomerInfo(device.getCustomerInfo());
            }
        }

        if ("REGIONAL_AUDITOR".equals(role)) {
            response.setCustomerInfo(device.getCustomerInfo()); // Auditor sees all
            List<DeviceEventResponse> events = deviceEventRepository
                .findByDeviceSerialNumberOrderByTimestampDesc(device.getSerialNumber())
                .stream().map(this::mapEventToResponse)
                .collect(Collectors.toList());
            response.setEvents(events);
        }

        return response;
    }

    private DeviceEventResponse mapEventToResponse(DeviceEvent event) {
        DeviceEventResponse response = new DeviceEventResponse();
        response.setId(event.getId());
        response.setDeviceSerialNumber(event.getDeviceSerialNumber());
        response.setAction(event.getAction());
        response.setPerformedByRole(event.getPerformedByRole());
        response.setTimestamp(event.getTimestamp());
        response.setMetadata(event.getMetadata());
        return response;
    }
}
