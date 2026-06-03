package com.thinktube.thinktube_backend.repository;

import com.thinktube.thinktube_backend.entity.WatchHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public interface WatchHistoryRepository extends JpaRepository<WatchHistory, Long> {

    List<WatchHistory> findByUserIdOrderByWatchedAtDesc(Long userId);

    Optional<WatchHistory> findByUserIdAndVideoId(Long userId, Long videoId);

    List<WatchHistory> findByUserId(Long userId);

    //  analytics query
    @Query("SELECT w.category, SUM(w.watchTime) " +
            "FROM WatchHistory w " +
            "WHERE w.userId = :userId AND w.category IS NOT NULL " +
            "GROUP BY w.category")
    List<Object[]> getCategoryWiseTime(@Param("userId") Long userId);


    //aaj ka code

    @Query(value = """
    SELECT category, SUM(watch_time) as totalTime
    FROM watch_history
    WHERE user_id = :userId
    AND watched_at BETWEEN :start AND :end
    GROUP BY category
""", nativeQuery = true)
    List<Map<String, Object>> getAnalyticsBetween(
            @Param("userId") Long userId,
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end
    );


    @Query("SELECT COALESCE(SUM(h.watchTime),0) FROM WatchHistory h WHERE h.videoId = :videoId")
    long sumWatchTimeByVideoId(@Param("videoId") Long videoId);

}