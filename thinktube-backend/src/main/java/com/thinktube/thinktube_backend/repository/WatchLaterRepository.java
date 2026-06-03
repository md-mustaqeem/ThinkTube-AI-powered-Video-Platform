package com.thinktube.thinktube_backend.repository;

import com.thinktube.thinktube_backend.entity.WatchLater;
import jakarta.transaction.Transactional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface WatchLaterRepository extends JpaRepository<WatchLater, Long> {

    //  FIND (same)
    Optional<WatchLater> findByUser_IdAndVideo_Id(Long userId, Long videoId);

    //  FIXED DELETE (ONLY CHANGE)
    @Modifying
    @Transactional
    @Query("DELETE FROM WatchLater wl WHERE wl.user.id = :userId AND wl.video.id = :videoId")
    void deleteWatchLater(@Param("userId") Long userId,
                          @Param("videoId") Long videoId);

    //  FULL FETCH (same)
    @Query("""
        SELECT DISTINCT wl FROM WatchLater wl
        JOIN FETCH wl.video v
        JOIN FETCH v.channel c
        JOIN FETCH c.user
        LEFT JOIN FETCH v.tags
        WHERE wl.user.id = :userId
    """)
    List<WatchLater> findFullWatchLater(Long userId);
}