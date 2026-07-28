package com.company.erp.dto;

import lombok.Data;
import java.util.Map;

@Data
public class ManufactureRequest {
    private Integer quantity;
    private Long productId;
    private Map<String, Object> manufacturingSpecs;
}
