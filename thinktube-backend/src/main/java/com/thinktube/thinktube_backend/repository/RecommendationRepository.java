package com.thinktube.thinktube_backend.repository;

import com.thinktube.thinktube_backend.entity.Video;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface RecommendationRepository extends JpaRepository<Video, Long> {

    //  Same channel
    @Query("""
        SELECT v FROM Video v 
        WHERE v.channel.id = :channelId 
        AND v.id != :videoId 
        ORDER BY v.views DESC
    """)
    List<Video> findBySameChannel(Long channelId, Long videoId);

    //  Same category
    @Query("""
        SELECT v FROM Video v 
        WHERE v.category = :category 
        AND v.id != :videoId 
        ORDER BY v.views DESC
    """)
    List<Video> findByCategory(String category, Long videoId);

    //  Tags match
    @Query("""
        SELECT DISTINCT v FROM Video v 
        JOIN v.tags t 
        WHERE t IN :tags 
        AND v.id != :videoId 
        ORDER BY v.views DESC
    """)
    List<Video> findByTags(List<String> tags, Long videoId);

    // CONTENT BASED (MANDATORY NOW)
    @Query("""
        SELECT v FROM Video v 
        WHERE (
            LOWER(v.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
            LOWER(v.description) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
            LOWER(v.transcript) LIKE LOWER(CONCAT('%', :keyword, '%'))
        )
        AND v.id != :videoId
        ORDER BY v.views DESC
    """)
    List<Video> findByContentKeyword(String keyword, Long videoId);
}