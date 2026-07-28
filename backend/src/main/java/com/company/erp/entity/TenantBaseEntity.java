package com.company.erp.entity;

import jakarta.persistence.MappedSuperclass;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.Filter;
import org.hibernate.annotations.FilterDef;
import org.hibernate.annotations.ParamDef;

@MappedSuperclass
@FilterDef(name = "tenantFilter", parameters = {@ParamDef(name = "tenantId", type = Long.class)})
@Filter(name = "tenantFilter", condition = "tenant_id = :tenantId")
@Getter
@Setter
public abstract class TenantBaseEntity {
    
    private Long tenantId;

    @jakarta.persistence.PrePersist
    @jakarta.persistence.PreUpdate
    public void prePersist() {
        if (this.tenantId == null) {
            this.tenantId = com.company.erp.config.TenantContext.getCurrentTenant();
        }
    }
}
