package com.thinktube.thinktube_backend.service;

import com.thinktube.thinktube_backend.entity.Video;
import com.thinktube.thinktube_backend.entity.WatchLater;
import com.thinktube.thinktube_backend.entity.User;
import com.thinktube.thinktube_backend.repository.WatchLaterRepository;
import com.thinktube.thinktube_backend.repository.VideoRepository;
import com.thinktube.thinktube_backend.repository.UserRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@Transactional // 🔥 IMPORTANT
public class WatchLaterService {

    @Autowired
    private WatchLaterRepository repository;

    @Autowired
    private VideoRepository videoRepository;

    @Autowired
    private UserRepository userRepository;

    // ✅ TOGGLE (same logic, only delete method changed)
    public String toggleWatchLater(Long userId, Long videoId) {

        var existing = repository.findByUser_IdAndVideo_Id(userId, videoId);

        if (existing.isPresent()) {
            repository.deleteWatchLater(userId, videoId); // 🔥 FIX
            return "Removed from Watch Later";
        } else {

            Video video = videoRepository.findById(videoId)
                    .orElseThrow(() -> new RuntimeException("Video not found"));

            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            WatchLater wl = WatchLater.builder()
                    .user(user)
                    .video(video)
                    .build();

            repository.save(wl);
            return "Added to Watch Later";
        }
    }

    // ✅ GET ALL (same)
    public List<Video> getUserWatchLater(Long userId) {

        List<WatchLater> list = repository.findFullWatchLater(userId);

        return list.stream()
                .map(WatchLater::getVideo)
                .toList();
    }
}