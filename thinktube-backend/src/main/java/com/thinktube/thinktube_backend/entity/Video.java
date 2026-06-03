package com.thinktube.thinktube_backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.thinktube.thinktube_backend.enums.ContentType;
import com.thinktube.thinktube_backend.enums.Privacy;
import com.thinktube.thinktube_backend.enums.ProcessingStatus;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name = "videos")
public class Video {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    //  Basic Info
    @NotBlank
    @Size(min = 5, max = 300)
    @Column(nullable = false, length = 300)
    private String title;

    @NotBlank
    @Size(min = 10, max = 1000)
    @Column(columnDefinition = "TEXT")
    private String description;

    //  File URLs
    @Column(columnDefinition = "TEXT")
    private String videoUrl;

    @Column(columnDefinition = "TEXT")
    private String thumbnailUrl;

    //  Processing Status
    @Enumerated(EnumType.STRING)
    private ProcessingStatus processingStatus = ProcessingStatus.UPLOADED;

    private Boolean transcriptGenerated = false;
    private Boolean quizGenerated = false;

    //  Metadata
    private Long duration;
    private String language;

    private Long fileSize;
    private String originalFileName;

    // 🏷 Tags
    @ElementCollection
    @CollectionTable(name = "video_tags", joinColumns = @JoinColumn(name = "video_id"))
    @Column(name = "tag", length = 250) // each tag max 50 chars
    private List<
            @Size(max = 250)
                    String
            > tags;

    //  Category
    private String category;

    //  Privacy
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Privacy privacy;

    //  Content Type
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ContentType contentType;

    //  Transcript
    @Column(columnDefinition = "TEXT")
    private String transcript;

    //  Stats
    @Builder.Default
    @Column(nullable = false)
    private Long views = 0L;

    @Builder.Default
    private Long likes = 0L;

    //  Channel Mapping
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "channel_id", nullable = false)
    @JsonIgnoreProperties("videos")
    private Channel channel;

    // ⏱ Timestamps
    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}