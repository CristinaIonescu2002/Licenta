package com.adoptipet.repository;

import com.adoptipet.entity.Pet;
import com.adoptipet.service.dto.PetDto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PetRepository extends JpaRepository<Pet, UUID> {
    @Query("""
        SELECT p FROM Pet p 
            JOIN FETCH p.user 
        WHERE p.user.id = :userId
    """)
    List<Pet> findAllByUserIdWithUser(UUID userId);


    @Query("""
        SELECT p FROM Pet p
            JOIN FETCH p.user u
            LEFT JOIN FETCH u.shelter
            LEFT JOIN FETCH p.mediaFiles
        WHERE p.id = :id
    """)

    Optional<Pet> findByIdWithUserAndMedia(@Param("id") UUID id);

    @Query("SELECT p FROM Pet p LEFT JOIN FETCH p.mediaFiles WHERE p.user.id = :userId")
    List<Pet> findAllByUserId(@Param("userId") UUID userId);


//    @Query("SELECT p FROM Pet p JOIN FETCH p.user u LEFT JOIN FETCH u.shelter WHERE u.id = :userId")
//    List<Pet> findAllByUserIdWithUserAndShelter(UUID userId);
//
//    @Query("""
//        SELECT p FROM Pet p
//            JOIN FETCH p.user u
//            LEFT JOIN FETCH u.shelter
//        WHERE p.id = :id
//    """)
//    Optional<Pet> findByIdWithUser(UUID id);
}
