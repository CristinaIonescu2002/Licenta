package com.adoptipet.service.dto;

import jakarta.validation.constraints.Email;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ShelterDto {
    private UUID id;
    private String nume;
    private String adresa;
    private String telefon;
    private String email;
    private String descriere;
}
