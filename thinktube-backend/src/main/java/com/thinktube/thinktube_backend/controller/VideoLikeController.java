package com.thinktube.thinktube_backend.controller;

import com.thinktube.thinktube_backend.enums.LikeType;
import com.thinktube.thinktube_backend.service.VideoLikeService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/videos")
@CrossOrigin
public class VideoLikeController {

    private final VideoLikeService service;

    public VideoLikeController(VideoLikeService service) {
        this.service = service;
    }

    // 👍 LIKE / 👎 DISLIKE
    @PostMapping("/like")
    public Map<String, Object> likeVideo(
            @RequestParam Long userId,
            @RequestParam Long videoId,
            @RequestParam String type
    ) {

        LikeType likeType = LikeType.valueOf(type.toUpperCase());

        String status = service.toggleLike(userId, videoId, likeType);

        return Map.of(
                "status", status,
                "likes", service.getLikes(videoId),
                "dislikes", service.getDislikes(videoId)
        );
    }

    // 🔥 GET STATUS (page load ke liye)
    @GetMapping("/like/status")
    public Map<String, Object> getStatus(
            @RequestParam Long userId,
            @RequestParam Long videoId
    ) {

        LikeType type = service.getUserReaction(userId, videoId);

        return Map.of(
                "liked", type == LikeType.LIKE,
                "disliked", type == LikeType.DISLIKE,
                "likes", service.getLikes(videoId),
                "dislikes", service.getDislikes(videoId)
        );
    }
}