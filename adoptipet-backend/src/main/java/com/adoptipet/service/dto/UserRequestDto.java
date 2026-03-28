package com.adoptipet.service.dto;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserRequestDto {
    private String username;
    private String firstName;
    private String lastName;
    private String email;
    private String password;
    private boolean hasShelter;
    private UUID shelterId;
    private Long roleId;
}
