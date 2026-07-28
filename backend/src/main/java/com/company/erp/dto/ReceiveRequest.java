package com.company.erp.dto;

import lombok.Data;
import java.util.Map;

@Data
public class ReceiveRequest {
    private Map<String, Object> retailInfo;
}
