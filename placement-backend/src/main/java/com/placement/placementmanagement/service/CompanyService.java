
package com.placement.placementmanagement.service;

import com.placement.placementmanagement.entity.Company;
import com.placement.placementmanagement.repository.CompanyRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CompanyService {

    private final CompanyRepository companyRepository;

    public CompanyService(CompanyRepository companyRepository) {
        this.companyRepository = companyRepository;
    }

    // Add Company
    public Company addCompany(Company company) {

        if (companyRepository.existsByCompanyName(
                company.getCompanyName())) {
            throw new RuntimeException("Company already exists");
        }

        return companyRepository.save(company);
    }

    // Get All Companies
    public List<Company> getAllCompanies() {
        return companyRepository.findAll();
    }

    // Get Company By ID
    public Company getCompanyById(Long id) {
        return companyRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Company not found"));
    }

    // Update Company
    public Company updateCompany(Long id, Company updatedCompany) {

        Company company = getCompanyById(id);

        company.setCompanyName(updatedCompany.getCompanyName());
        company.setLocation(updatedCompany.getLocation());
        company.setWebsite(updatedCompany.getWebsite());
        company.setDescription(updatedCompany.getDescription());
        company.setHrEmail(updatedCompany.getHrEmail());
        company.setContactNumber(updatedCompany.getContactNumber());

        return companyRepository.save(company);
    }

    // Delete Company
    public void deleteCompany(Long id) {
        Company company = getCompanyById(id);
        companyRepository.delete(company);
    }
}
