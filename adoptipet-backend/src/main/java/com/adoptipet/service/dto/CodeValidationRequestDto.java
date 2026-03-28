package com.adoptipet.service.dto;

import lombok.Data;

@Data
public class CodeValidationRequestDto {
    private String username;
    private String code;
}