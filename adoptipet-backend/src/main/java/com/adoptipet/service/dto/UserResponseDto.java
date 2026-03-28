package com.adoptipet.service.dto;
import com.adoptipet.entity.User;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserResponseDto {
    private UUID id;
    private String username;
    private String firstName;
    private String lastName;
    private String email;
    private boolean hasShelter;
    private UUID shelterId;
    private String ShelterName;
    private LocalDateTime creationTime;
    private Long roleId;
    private String roleName;
}
