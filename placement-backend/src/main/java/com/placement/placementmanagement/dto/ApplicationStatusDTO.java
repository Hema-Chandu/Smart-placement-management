
package com.placement.placementmanagement.dto;

import jakarta.validation.constraints.NotNull;

public class ApplicationStatusDTO {

    @NotNull(message = "Application status is required")
    private String status;

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
