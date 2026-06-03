package com.thinktube.thinktube_backend.service;

import com.thinktube.thinktube_backend.entity.Video;
import com.thinktube.thinktube_backend.entity.VideoLike;
import com.thinktube.thinktube_backend.enums.LikeType;
import com.thinktube.thinktube_backend.repository.VideoLikeRepository;
import com.thinktube.thinktube_backend.repository.VideoRepository;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class VideoLikeService {

    private final VideoLikeRepository repo;
    private final VideoRepository videoRepo;

    public VideoLikeService(VideoLikeRepository repo, VideoRepository videoRepo) {
        this.repo = repo;
        this.videoRepo = videoRepo;
    }

    public String toggleLike(Long userId, Long videoId, LikeType type) {

        Optional<VideoLike> existing =
                repo.findByUserIdAndVideo_Id(userId, videoId);

        if (existing.isPresent()) {
            VideoLike like = existing.get();

            // same click → remove
            if (like.getType() == type) {
                repo.delete(like);
                return "removed";
            }

            // switch LIKE ↔ DISLIKE
            like.setType(type);
            repo.save(like);
            return "updated";
        }

        // new like/dislike
        Video video = videoRepo.findById(videoId)
                .orElseThrow(() -> new RuntimeException("Video not found"));

        VideoLike newLike = new VideoLike();
        newLike.setUserId(userId);
        newLike.setVideo(video);
        newLike.setType(type);

        repo.save(newLike);

        return "added";
    }

    public long getLikes(Long videoId) {
        return repo.countByVideo_IdAndType(videoId, LikeType.LIKE);
    }

    public long getDislikes(Long videoId) {
        return repo.countByVideo_IdAndType(videoId, LikeType.DISLIKE);
    }

    // 🔥 check user status (important for frontend)
    public LikeType getUserReaction(Long userId, Long videoId) {
        return repo.findByUserIdAndVideo_Id(userId, videoId)
                .map(VideoLike::getType)
                .orElse(null);
    }
}