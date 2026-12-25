package com.app.NoteLibs.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "featured_character_override")
@Data
public class FeaturedCharacterOverride {
    @Id
    private Integer id;

    @OneToOne
    @JoinColumn(name = "character_id")
    private FeaturedCharacter character;
}
