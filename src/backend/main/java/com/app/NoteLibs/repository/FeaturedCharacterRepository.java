package com.app.NoteLibs.repository;

import com.app.NoteLibs.model.FeaturedCharacter;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FeaturedCharacterRepository extends JpaRepository<FeaturedCharacter, Long> {
    List<FeaturedCharacter> findByIsActiveTrueOrderByIdAsc();
}
