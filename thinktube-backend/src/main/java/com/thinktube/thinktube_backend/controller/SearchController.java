package com.thinktube.thinktube_backend.controller;

import com.thinktube.thinktube_backend.entity.Video;
import com.thinktube.thinktube_backend.service.SearchService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/search")
@RequiredArgsConstructor
public class SearchController {

    private final SearchService searchService;

    @GetMapping("/videos")
    public ResponseEntity<List<Video>> searchVideos(
            @RequestParam(required = false, defaultValue = "") String keyword,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String language,
            @RequestParam(required = false) String uploadTime
    ) {
        return ResponseEntity.ok(
                searchService.searchVideos(
                        keyword,
                        category,
                        type,
                        language,
                        uploadTime
                )
        );
    }
}