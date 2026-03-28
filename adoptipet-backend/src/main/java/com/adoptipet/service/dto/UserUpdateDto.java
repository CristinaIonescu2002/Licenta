package com.adoptipet.service.dto;

import jakarta.validation.constraints.Email;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserUpdateDto {
    private UUID id;

    private String username;

    private String firstName;

    private String lastName;

    @Email(message = "Invalid email format")
    private String email;

//    private String password; // Poți ignora dacă nu vrei să permită schimbarea parolei aici
}
