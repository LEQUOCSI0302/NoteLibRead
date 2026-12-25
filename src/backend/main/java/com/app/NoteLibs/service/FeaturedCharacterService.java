package com.app.NoteLibs.service;

import com.app.NoteLibs.model.FeaturedCharacter;
import com.app.NoteLibs.model.FeaturedCharacterOverride;
import com.app.NoteLibs.repository.FeaturedCharacterOverrideRepository;
import com.app.NoteLibs.repository.FeaturedCharacterRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Random;

@Service
@RequiredArgsConstructor
public class FeaturedCharacterService {
    private final FeaturedCharacterRepository characterRepository;
    private final FeaturedCharacterOverrideRepository overrideRepository;

    // Admin ghim thì thắng. Không ghim thì random theo ngày:
    // cùng một ngày ai vào cũng thấy một nhân vật, qua ngày mới đổi, có thể lặp lại.
    public FeaturedCharacter characterOfToday() {
        FeaturedCharacterOverride override = overrideRepository.findById(1).orElse(null);
        if (override != null && override.getCharacter() != null) {
            return override.getCharacter();
        }

        List<FeaturedCharacter> characters = characterRepository.findByIsActiveTrueOrderByIdAsc();
        if (characters.isEmpty()) return null;

        long daySeed = LocalDate.now().toEpochDay();
        int index = new Random(daySeed).nextInt(characters.size());
        return characters.get(index);
    }

    public List<FeaturedCharacter> findAll() {
        return characterRepository.findAll();
    }

    public FeaturedCharacter save(FeaturedCharacter character) {
        return characterRepository.save(character);
    }

    public void delete(Long id) {
        characterRepository.deleteById(id);
    }

    // characterId = null nghĩa là bỏ ghim, quay lại random theo ngày.
    public void setOverride(Long characterId) {
        FeaturedCharacterOverride override = overrideRepository.findById(1)
                .orElseGet(() -> {
                    FeaturedCharacterOverride created = new FeaturedCharacterOverride();
                    created.setId(1);
                    return created;
                });

        if (characterId == null) {
            override.setCharacter(null);
        } else {
            override.setCharacter(characterRepository.findById(characterId).orElse(null));
        }
        overrideRepository.save(override);
    }
}
