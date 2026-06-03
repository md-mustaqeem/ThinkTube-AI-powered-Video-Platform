
package com.thinktube.thinktube_backend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "watch_history") // 🔥 FIX
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class WatchHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long userId;
    private Long videoId;

    private String category;

    @Column(name = "watch_time", nullable = false)
    private int watchTime;

    @Column(nullable = false)
    private int duration;

    @Column(name = "watched_at") // optional but recommended
    private LocalDateTime watchedAt;
}