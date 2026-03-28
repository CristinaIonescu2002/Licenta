package com.adoptipet.service;

import com.adoptipet.config.security.JwtGenerator;
import com.adoptipet.entity.PasswordResetToken;
import com.adoptipet.entity.Role;
import com.adoptipet.entity.Shelter;
import com.adoptipet.entity.User;
import com.adoptipet.repository.PasswordResetTokenRepository;
import com.adoptipet.repository.RoleRepository;
import com.adoptipet.repository.ShelterRepository;
import com.adoptipet.repository.UserRepository;
import com.adoptipet.service.dto.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class AuthService {
    @Autowired
    private PasswordEncoder passwordEncoder;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private RoleRepository roleRepository;
    @Autowired
    private PasswordResetTokenRepository passwordResetTokenRepository;
    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private ShelterService shelterService;

    @Autowired
    private JwtGenerator jwtGenerator;

    @Autowired
    private EmailService emailService;

    @Autowired
    private PasswordResetTokenRepository tokenRepository;

    @Value("${token.ttl}")
    private long tokenTTL;


    public void register(RegisterDto registerDto) {

        if(userRepository.existsByEmail(registerDto.getEmail())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email-ul este deja folosit");
        }

        if (userRepository.existsByUsername(registerDto.getUsername())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Username deja utilizat");
        }

        User user = new User();
        user.setUsername(registerDto.getUsername());
        user.setFirstName(registerDto.getFirstName());
        user.setLastName(registerDto.getLastName());
        user.setEmail(registerDto.getEmail());
        user.setPassword(passwordEncoder.encode(registerDto.getPassword()));
        user.setHasShelter(registerDto.isHasShelter());

        Role roleToAssign = roleRepository.findByName(
                registerDto.isHasShelter() ? "ADAPOST" : "NORMAL"
        ).orElseThrow(() -> new RuntimeException("Rol inexistent"));

        user.setRole(roleToAssign);
        userRepository.save(user);

        if (roleToAssign.getId() == 3) {
            ShelterCreateDto dto = new ShelterCreateDto();

            dto.setNume("Adăpost generat automat");
            dto.setEmail(registerDto.getEmail());
            dto.setAdresa("Adresa implicită");
            dto.setTelefon("0000000000");
            dto.setDescriere("Adăpost creat automat de manager");

            Shelter shelter = shelterService.createShelter(dto, user);
            user.setShelter(shelter);
            userRepository.save(user);
        }
    }

    public String login(LoginDto loginDto) {
        Optional<User> optionalUser = userRepository.findUserByUsername(loginDto.getUsername());
        if(optionalUser.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Credențiale greșite. Username-ul nu exista.");
        }

        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            loginDto.getUsername(),
                            loginDto.getPassword()
                    )
            );

            System.out.println("Userul s-a autentificat cu succes: " + loginDto.getUsername());

            SecurityContextHolder.getContext().setAuthentication(authentication);

            String token = jwtGenerator.generateToken(authentication);
            System.out.println("Token generat: " + token);
            return token;
        } catch (BadCredentialsException ex) {
            System.out.println("Parolă greșită pentru userul: " + loginDto.getUsername());
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Credențiale greșite.");
        }
    }

    public void validateResetCode(CodeValidationRequestDto request) {
        PasswordResetToken token = tokenRepository.findByUsernameAndCode(request.getUsername(), request.getCode())
                .orElseThrow(() -> new IllegalArgumentException("Cod invalid."));

        if (token.getExpiration().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Codul a expirat.");
        }
    }

    public void forgotPassword(ForgotPasswordRequest request) {
        String code = String.valueOf((int) (100000 + Math.random() * 900000));
        LocalDateTime expiration = LocalDateTime.now().plusMinutes(5); // expira in 5 minute

        PasswordResetToken token = new PasswordResetToken();
        token.setUsername(request.getUsername());
        token.setCode(code);
        token.setExpiration(expiration);
        passwordResetTokenRepository.save(token);

        emailService.sendCodeEmail(request.getEmail(), code);
    }

    public void changePassword(ResetPasswordDto dto) {
        User user = userRepository.findUserByUsername(dto.getUsername())
                .orElseThrow(() -> new UsernameNotFoundException("Username invalid"));

        if (!user.getEmail().equals(dto.getEmail())) {
            throw new IllegalArgumentException("Email invalid pentru acest username");
        }

        user.setPassword(passwordEncoder.encode(dto.getNewPassword()));
        userRepository.save(user);
    }
}
