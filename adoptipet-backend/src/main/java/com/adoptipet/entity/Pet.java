package com.adoptipet.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.GenericGenerator;

import java.time.LocalDateTime;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(name = "pets")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@ToString(exclude = {"mediaFiles", "user", "profileImage"})
@EqualsAndHashCode(exclude = {"mediaFiles", "user", "profileImage"})
public class Pet {

    @Id
    @GeneratedValue(generator = "UUID")
    @GenericGenerator(
            name = "UUID",
            strategy = "org.hibernate.id.UUIDGenerator"
    )
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "name")
    private String name;

    @Column(name = "description")
    private String description;

    @Column(name = "behavior")
    private String behavior;

    @Column(name = "medical_history")
    private String medicalHistory;

    @Column(name = "compatibility")
    private String compatibility;

    @Column(name = "age", length = 20)
    private String age;

    @Column(name = "is_adopted")
    @Builder.Default
    private boolean isAdopted = false;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @OneToMany(mappedBy = "pet", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<MediaFile> mediaFiles;

    @ManyToOne
    @JoinColumn(name = "profile_image_id")
    private MediaFile profileImage;

    @Column(name = "creation_time")
    private LocalDateTime creationTime;

    @Column(name = "updated_time")
    private LocalDateTime updatedTime;

    @PrePersist
    public void prePersist() {
        LocalDateTime now = LocalDateTime.now();
        this.creationTime = now;
        this.updatedTime = now;
    }
}
