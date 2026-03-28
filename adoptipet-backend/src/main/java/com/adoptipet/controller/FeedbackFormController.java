package com.adoptipet.controller;

import com.adoptipet.service.dto.FeedbackFormCreateDto;
import com.adoptipet.service.dto.FeedbackFormDto;
import com.adoptipet.service.FeedbackFormService;
import com.adoptipet.service.dto.FeedbackSolvedUpdateDto;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/feedback")
@RequiredArgsConstructor
public class FeedbackFormController {

    private final FeedbackFormService feedbackFormService;

    @PostMapping
    public ResponseEntity<String> submitFeedback(@Valid @RequestBody FeedbackFormCreateDto dto) {
        feedbackFormService.saveFeedback(dto);
        return ResponseEntity.ok("Feedback trimis cu succes!");
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public ResponseEntity<List<FeedbackFormDto>> getAllFeedback() {
        return ResponseEntity.ok(feedbackFormService.getAllFeedback());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/{id}")
    public ResponseEntity<?> getFeedbackById(@PathVariable UUID id) {
        return feedbackFormService.getFeedbackById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteFeedback(@PathVariable UUID id) {
        feedbackFormService.deleteFeedbackById(id);
        return ResponseEntity.ok("Formular șters cu succes.");
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/{id}/solved")
    public ResponseEntity<String> updateSolvedStatus(@PathVariable UUID id, @RequestBody FeedbackSolvedUpdateDto dto) {
        feedbackFormService.updateSolvedStatus(id, dto.isSolved());
        return ResponseEntity.ok("Starea 'solved' a fost actualizată.");
    }
}
