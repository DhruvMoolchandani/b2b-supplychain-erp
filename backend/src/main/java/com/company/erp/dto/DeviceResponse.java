package com.company.erp.dto;

import com.company.erp.entity.DeviceStatus;
import lombok.Data;
import java.util.Map;
import java.util.List;

@Data
public class DeviceResponse {
    private Long id;
    private String serialNumber;
    private String productName;
    private DeviceStatus status;
    private Map<String, Object> manufacturingSpecs;
    private Map<String, Object> logisticsInfo;
    private Map<String, Object> retailInfo;
    private Map<String, Object> customerInfo;
    
    // For Auditor
    private List<DeviceEventResponse> events;
}
