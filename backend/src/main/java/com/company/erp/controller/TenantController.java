package com.company.erp.controller;

import com.company.erp.entity.CompanyTenant;
import com.company.erp.repository.CompanyTenantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/tenants")
@CrossOrigin(origins = "*")
public class TenantController {

    @Autowired
    private CompanyTenantRepository companyTenantRepository;

    @GetMapping
    public List<CompanyTenant> getAllTenants() {
        return companyTenantRepository.findAll();
    }

    @PostMapping
    public CompanyTenant createTenant(@RequestHeader("X-Role") String role, @RequestBody CompanyTenant tenant) {
        if (!"SUPER_ADMIN".equals(role)) throw new RuntimeException("Unauthorized");
        return companyTenantRepository.save(tenant);
    }
}
