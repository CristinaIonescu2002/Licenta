package com.adoptipet.service.dto;

import com.adoptipet.entity.Role;
import com.adoptipet.entity.User;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserDto {
    private UUID id;
    private String username;
    private String firstName;
    private String lastName;
    private String email;
    private boolean hasShelter;
    private ShelterDto shelter;
    private Role role;
    private LocalDateTime creationTime;
}
