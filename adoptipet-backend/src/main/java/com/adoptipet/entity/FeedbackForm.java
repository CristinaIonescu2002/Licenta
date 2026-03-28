package com.adoptipet.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.GenericGenerator;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "feedback_form")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FeedbackForm {

    @Id
    @GeneratedValue(generator = "UUID")
    @GenericGenerator(name = "UUID", strategy = "org.hibernate.id.UUIDGenerator")
    private UUID id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "creation_time")
    private LocalDateTime creationTime;

    private String reason;

    private String userType;

    private boolean termsAccepted;

    @Column(name = "solved")
    private boolean solved;

    @PrePersist
    public void prePersist() {
        this.creationTime = LocalDateTime.now();
        this.solved = false;
    }
}