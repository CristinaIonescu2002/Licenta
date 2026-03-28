package com.adoptipet.service.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PetCreateDto {
    private String name;
    private String description;
    private String behavior;
    private String medicalHistory;
    private String compatibility;
    private String age;
    private Boolean isAdopted;
    private UUID userId;
}
