package com.thinktube.thinktube_backend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class QuizAttempt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long videoId;
    private Long userId;

    private int score;
    private int total;

    @Lob //  IMPORTANT
    @Column(columnDefinition = "LONGTEXT")
    private String answersJson;
}