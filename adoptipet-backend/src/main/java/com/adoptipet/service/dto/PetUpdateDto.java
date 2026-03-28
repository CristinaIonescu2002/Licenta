package com.adoptipet.service.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PetUpdateDto {
    private String nume;
    private String descriere;
    private String behavior;
    private String medicalHistory;
    private String compatibility;
    private String age;
    private Boolean isAdopted;
}
