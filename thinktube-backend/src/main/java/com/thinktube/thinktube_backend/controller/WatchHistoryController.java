package com.thinktube.thinktube_backend.controller;

import com.thinktube.thinktube_backend.entity.WatchHistory;
import com.thinktube.thinktube_backend.service.WatchHistoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/history")
public class WatchHistoryController {

    @Autowired
    private WatchHistoryService historyService;

    @PostMapping("/add")
    public String addHistory(
            @RequestParam Long userId,
            @RequestParam Long videoId
    ) {
        historyService.saveHistory(userId, videoId);
        return "Saved";
    }

    @GetMapping("/user/{userId}")
    public List<WatchHistory> getHistory(@PathVariable Long userId) {
        return historyService.getUserHistory(userId);
    }


    @PostMapping("/save")
    public void saveWithTime(@RequestBody WatchHistory data) {
        System.out.println("API HIT ✅ " + data.getWatchTime());

        historyService.saveHistoryWithTime(
                data.getUserId(),
                data.getVideoId(),
                data.getCategory(),
                data.getWatchTime(),
                data.getDuration()
        );
    }

    // 🔥 ANALYTICS
    @GetMapping("/analytics/{userId}")
    public List<Map<String, Object>> getAnalytics(@PathVariable Long userId) {
        return historyService.getAnalytics(userId);
    }




    @GetMapping("/analytics/{userId}/filter")
    public List<Map<String, Object>> getAnalyticsByFilter(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "day") String filter
    ) {
        return historyService.getAnalyticsByDateFilter(userId, filter);
    }

    // aaj ka work

    @GetMapping("/continue/{userId}")
    public List<WatchHistory> getContinueLearning(@PathVariable Long userId) {
        return historyService.getContinueLearning(userId);
    }
}