package com.adoptipet.service.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.beans.factory.annotation.Value;

@Data
@NoArgsConstructor
public class LoginResponseDto {
    @JsonProperty("token")
    private String token;


    public LoginResponseDto(String token) {
        this.token = token;
    }
}
