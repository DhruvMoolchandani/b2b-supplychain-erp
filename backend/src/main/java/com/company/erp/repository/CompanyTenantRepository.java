package com.company.erp.repository;

import com.company.erp.entity.CompanyTenant;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CompanyTenantRepository extends JpaRepository<CompanyTenant, Long> {
}
