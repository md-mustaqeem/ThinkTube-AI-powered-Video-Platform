package com.thinktube.thinktube_backend.repository;

import com.thinktube.thinktube_backend.entity.VideoLike;
import com.thinktube.thinktube_backend.enums.LikeType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface VideoLikeRepository extends JpaRepository<VideoLike, Long> {

    // 🔥 IMPORTANT (mapping ke hisaab se)
    Optional<VideoLike> findByUserIdAndVideo_Id(Long userId, Long videoId);

    long countByVideo_IdAndType(Long videoId, LikeType type);
}