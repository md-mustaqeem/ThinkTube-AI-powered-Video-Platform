package com.thinktube.thinktube_backend.controller;

import com.thinktube.thinktube_backend.entity.Video;
import com.thinktube.thinktube_backend.service.WatchLaterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/watchlater")
public class WatchLaterController {

    @Autowired
    private WatchLaterService service;

    // ✅ Toggle (Add / Remove)
    @PostMapping("/toggle")
    public String toggle(@RequestParam Long userId,
                         @RequestParam Long videoId) {

        return service.toggleWatchLater(userId, videoId);
    }

    // ✅ Get All WatchLater Videos
    @GetMapping("/{userId}")
    public List<Video> getAll(@PathVariable Long userId) {

        return service.getUserWatchLater(userId);
    }
}