package com.adoptipet.service;

import com.adoptipet.service.dto.FeedbackFormCreateDto;
import com.adoptipet.service.dto.FeedbackFormDto;
import com.adoptipet.entity.FeedbackForm;
import com.adoptipet.repository.FeedbackFormRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FeedbackFormService {

    private final FeedbackFormRepository feedbackFormRepository;

    public void saveFeedback(FeedbackFormCreateDto dto) {
        FeedbackForm feedback = FeedbackForm.builder()
                .name(dto.getNume())
                .email(dto.getEmail())
                .description(dto.getDescription())
                .reason(dto.getReason())
                .userType(dto.getUserType())
                .termsAccepted(dto.isTermsAccepted())
                .build();

        feedbackFormRepository.save(feedback);
    }

    public List<FeedbackFormDto> getAllFeedback() {
        return feedbackFormRepository.findAll().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public Optional<FeedbackFormDto> getFeedbackById(UUID id) {
        return feedbackFormRepository.findById(id)
                .map(this::convertToDto);
    }

    private FeedbackFormDto convertToDto(FeedbackForm entity) {
        FeedbackFormDto dto = new FeedbackFormDto();
        dto.setId(entity.getId()); // doar dacă ai UUID în DTO
        dto.setNume(entity.getName());
        dto.setEmail(entity.getEmail());
        dto.setDescription(entity.getDescription());
        dto.setReason(entity.getReason());
        dto.setUserType(entity.getUserType());
        dto.setTermsAccepted(entity.isTermsAccepted());
        dto.setCreationTime(entity.getCreationTime());
        dto.setSolved(entity.isSolved());
        return dto;
    }


    public void deleteFeedbackById(UUID id) {
        feedbackFormRepository.deleteById(id);
    }

    public void updateSolvedStatus(UUID id, boolean solved) {
        FeedbackForm feedback = feedbackFormRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Feedback not found"));
        feedback.setSolved(solved);
        feedbackFormRepository.save(feedback);
    }
}
