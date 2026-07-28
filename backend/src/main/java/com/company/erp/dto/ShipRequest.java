package com.company.erp.dto;

import lombok.Data;
import java.util.Map;

@Data
public class ShipRequest {
    private Map<String, Object> logisticsInfo;
}
