package com.company.erp.dto;

import lombok.Data;
import java.util.Map;

@Data
public class SellRequest {
    private Map<String, Object> customerInfo;
}
