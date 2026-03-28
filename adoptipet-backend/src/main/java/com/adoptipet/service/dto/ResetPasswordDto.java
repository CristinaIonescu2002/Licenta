package com.adoptipet.service.dto;

import lombok.Data;

@Data
public class ResetPasswordDto {
    private String email;
    private String username;
    private String newPassword;
}
