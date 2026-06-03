package com.thinktube.thinktube_backend.repository;

import com.thinktube.thinktube_backend.entity.Video;
import com.thinktube.thinktube_backend.enums.ContentType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface SearchRepository extends JpaRepository<Video, Long> {

    @Query("""
SELECT v FROM Video v
WHERE 
(
 :keyword = '' 
 OR LOWER(v.title) LIKE LOWER(CONCAT('%', :keyword, '%'))
 OR LOWER(v.description) LIKE LOWER(CONCAT('%', :keyword, '%'))
 OR LOWER(v.channel.channelName) LIKE LOWER(CONCAT('%', :keyword, '%'))
)

AND (:category IS NULL OR LOWER(v.category) IN :category)
AND (:type IS NULL OR v.contentType IN :type)
AND (:language IS NULL OR LOWER(v.language) IN :language)
AND (:timeFilter IS NULL OR v.createdAt >= :timeFilter)

ORDER BY v.createdAt DESC
""")
    List<Video> searchVideos(
            @Param("keyword") String keyword,
            @Param("category") List<String> category,
            @Param("type") List<ContentType> type,
            @Param("language") List<String> language,
            @Param("timeFilter") LocalDateTime timeFilter
    );
}