package com.adoptipet.repository;

import com.adoptipet.entity.MediaFile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface MediaFileRepository extends JpaRepository<MediaFile, UUID> {
    List<MediaFile> findAllByPetId(UUID petId);

    @Query("SELECT m FROM MediaFile m JOIN FETCH m.pet p JOIN FETCH p.user WHERE m.id = :id")
    Optional<MediaFile> findByIdWithPetAndUser(@Param("id") UUID id);
}
