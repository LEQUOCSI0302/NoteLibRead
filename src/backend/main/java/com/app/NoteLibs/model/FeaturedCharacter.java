package com.app.NoteLibs.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "featured_characters")
@Data
public class FeaturedCharacter {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(name = "work_title", nullable = false)
    private String workTitle;

    @Column(name = "young_label")
    private String youngLabel;

    @Column(name = "adult_label")
    private String adultLabel;

    @Column(name = "young_image", nullable = false)
    private String youngImage;

    @Column(name = "adult_image", nullable = false)
    private String adultImage;

    @Column(name = "is_active")
    private Boolean isActive = true;
}
