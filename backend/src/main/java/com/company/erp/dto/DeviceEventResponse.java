package com.company.erp.dto;

import com.company.erp.entity.DeviceAction;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.Map;

@Data
public class DeviceEventResponse {
    private Long id;
    private String deviceSerialNumber;
    private DeviceAction action;
    private String performedByRole;
    private LocalDateTime timestamp;
    private Map<String, Object> metadata;
}
