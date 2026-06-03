package com.thinktube.thinktube_backend.controller;

import com.thinktube.thinktube_backend.entity.Video;
import com.thinktube.thinktube_backend.repository.VideoRepository;
import com.thinktube.thinktube_backend.service.RecommendationService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/recommend")
public class RecommendationController {

    @Autowired
    private RecommendationService recommendationService;

    @Autowired
    private VideoRepository videoRepository;


    // 🎯 MAIN API → GET recommendations
    @GetMapping("/{videoId}")
    public List<Video> getRecommendations(@PathVariable Long videoId) {

        Video currentVideo = videoRepository.findById(videoId)
                .orElseThrow(() -> new RuntimeException("Video not found"));

        return recommendationService.getRecommendedVideos(currentVideo);
    }


    // 🔥 OPTIONAL → content-based only (testing/debug)
    @GetMapping("/content/{videoId}")
    public List<Video> getContentBased(@PathVariable Long videoId) {

        Video currentVideo = videoRepository.findById(videoId)
                .orElseThrow(() -> new RuntimeException("Video not found"));

        return recommendationService.getRecommendedVideos(currentVideo);
    }
}