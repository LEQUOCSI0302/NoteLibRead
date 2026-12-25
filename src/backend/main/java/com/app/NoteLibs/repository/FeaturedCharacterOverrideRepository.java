package com.app.NoteLibs.repository;

import com.app.NoteLibs.model.FeaturedCharacterOverride;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FeaturedCharacterOverrideRepository
        extends JpaRepository<FeaturedCharacterOverride, Integer> {
}