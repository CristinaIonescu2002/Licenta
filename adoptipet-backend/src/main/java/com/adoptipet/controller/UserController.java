package com.adoptipet.controller;

import com.adoptipet.config.security.CustomUserDetails;
import com.adoptipet.config.security.JwtGenerator;
import com.adoptipet.entity.User;
import com.adoptipet.repository.UserRepository;
import com.adoptipet.service.UserService;
import com.adoptipet.service.dto.UserUpdateDto;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/user")
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private JwtGenerator jwtGenerator;

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    private static final Logger logger = LoggerFactory.getLogger(UserController.class);

    @GetMapping("/whoami")
    public ResponseEntity<?> whoami() {
        var authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated() || authentication.getPrincipal().equals("anonymousUser")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Not authenticated");
        }

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String username = userDetails.getUsername();

        Optional<User> userOptional = userRepository.findByUsername(username);
        if (userOptional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User not found in DB");
        }

        User user = userOptional.get();
        return ResponseEntity.ok(user);
    }

    @GetMapping("/test")
    public String test(Authentication auth) {
        return auth != null ? auth.getName() + " | " + auth.getAuthorities() : "No auth";
    }

    @PutMapping("/update")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> updateUser(@Valid @RequestBody UserUpdateDto dto) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated() || authentication.getPrincipal().equals("anonymousUser")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();

        UUID userId = userDetails.getId();
        User currentUser = userService.getUserById(userId);

        boolean isSelf = userId.equals(dto.getId());
        boolean isAdmin = "ADMIN".equals(currentUser.getRole().getName());

        if (!isSelf && !isAdmin) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Nu ai voie să modifici acest utilizator.");
        }

        userService.updateUserProfile(dto);

        if (isSelf)
        {
            User updatedUser = userService.getUserById(currentUser.getId());

            List<GrantedAuthority> authorities = List.of(new SimpleGrantedAuthority("ROLE_" + updatedUser.getRole().getName()));
            Authentication newAuth = new UsernamePasswordAuthenticationToken(updatedUser.getUsername(), null, authorities);

            String newToken = jwtGenerator.generateToken(newAuth);

            return ResponseEntity.ok(Map.of(
                    "message", "Profil actualizat cu succes.",
                    "newToken", newToken
            ));
        }

        return ResponseEntity.ok("Profil actualizat cu succes.");
    }
}
