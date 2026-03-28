package com.adoptipet.controller;
import com.adoptipet.entity.PasswordResetToken;
import com.adoptipet.entity.User;
import com.adoptipet.repository.PasswordResetTokenRepository;
import com.adoptipet.repository.UserRepository;
import com.adoptipet.service.AuthService;
import com.adoptipet.service.dto.*;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    @Autowired
    private AuthService authService;

    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);


    @RequestMapping(path ="/register", method = RequestMethod.POST)
    public ResponseEntity<?> register(@Valid @RequestBody RegisterDto registerDto) {
        logger.info("Request to register user {}", registerDto.getEmail());
        authService.register(registerDto);
        logger.info("Successfully registered user {}", registerDto.getEmail());
        return new ResponseEntity<>("User registered", HttpStatus.CREATED);
    }

    @RequestMapping(path ="/login", method = RequestMethod.POST)
    public ResponseEntity<?> login(@RequestBody LoginDto loginDto) {
        logger.info("Request to login for user {}", loginDto.getUsername());
        String token = authService.login(loginDto);
        logger.info("Successfully logged in user {}", loginDto.getUsername());

        LoginResponseDto response = new LoginResponseDto(token);
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody ForgotPasswordRequest request) {
        try {
            authService.forgotPassword(request);
            return ResponseEntity.ok("Codul a fost trimis.");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @PostMapping("/validate-reset-code")
    public ResponseEntity<?> validateCode(@RequestBody CodeValidationRequestDto request) {
        try {
            authService.validateResetCode(request);
            return ResponseEntity.ok("Cod valid.");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }


    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody ResetPasswordDto dto) {
        authService.changePassword(dto);

        return ResponseEntity.ok("Parolă resetată cu succes.");
    }

}
