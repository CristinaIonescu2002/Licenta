package com.adoptipet.repository;

import com.adoptipet.entity.FeedbackForm;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface FeedbackFormRepository extends JpaRepository<FeedbackForm, UUID> {
}
