package com.app.NoteLibs.controller;

import com.app.NoteLibs.model.FeaturedCharacter;
import com.app.NoteLibs.service.FeaturedCharacterService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/featured-character")
@RequiredArgsConstructor
public class FeaturedCharacterController {
    private final FeaturedCharacterService featuredCharacterService;

    @GetMapping("/today")
    public ResponseEntity<?> today() {
        FeaturedCharacter character = featuredCharacterService.characterOfToday();
        if (character == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(character);
    }

    // Các đường admin bên dưới cần khóa quyền admin trong SecurityConfig
    // trước khi đưa lên mạng thật.
    @GetMapping
    public List<FeaturedCharacter> findAll() {
        return featuredCharacterService.findAll();
    }

    @PostMapping
    public FeaturedCharacter create(@RequestBody FeaturedCharacter character) {
        return featuredCharacterService.save(character);
    }

    @PutMapping("/{id}")
    public FeaturedCharacter update(@PathVariable Long id,
                                    @RequestBody FeaturedCharacter character) {
        character.setId(id);
        return featuredCharacterService.save(character);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        featuredCharacterService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/override")
    public ResponseEntity<?> setOverride(@RequestBody Map<String, Long> body) {
        featuredCharacterService.setOverride(body.get("characterId"));
        return ResponseEntity.ok().build();
    }
}
