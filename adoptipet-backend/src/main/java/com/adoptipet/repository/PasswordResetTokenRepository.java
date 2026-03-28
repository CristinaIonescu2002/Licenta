package com.adoptipet.repository;

import com.adoptipet.entity.PasswordResetToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, UUID> {
    Optional<PasswordResetToken> findByUsernameAndCode(String username, String code);
    void deleteByUsername(String username);
}
