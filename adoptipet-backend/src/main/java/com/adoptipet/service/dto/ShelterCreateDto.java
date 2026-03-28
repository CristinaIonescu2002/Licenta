package com.adoptipet.service.dto;

import jakarta.validation.constraints.Email;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ShelterCreateDto {
    private String nume;
    private String adresa;
    private String telefon;

    @Email(message = "Invalid email format")
    private String email;
    private String descriere;
}
