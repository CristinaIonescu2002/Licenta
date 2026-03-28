package com.adoptipet.service.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class FeedbackFormDto {
    private UUID id;

    @NotBlank(message = "Nume is required")
    private String nume;

    @Email(message = "Invalid email format")
    @NotBlank(message = "Email is required")
    private String email;

    @NotBlank(message = "Description is required")
    private String description;

    private String reason;

    private String userType;

    private boolean termsAccepted;

    private LocalDateTime creationTime;

    private boolean solved;
}
