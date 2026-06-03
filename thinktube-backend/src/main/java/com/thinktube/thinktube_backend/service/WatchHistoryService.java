package com.thinktube.thinktube_backend.service;

import com.thinktube.thinktube_backend.entity.WatchHistory;
import com.thinktube.thinktube_backend.repository.WatchHistoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.*;

@Service
public class WatchHistoryService {

    @Autowired
    private WatchHistoryRepository repo;

    private static final ZoneId ZONE = ZoneId.of("Asia/Kolkata");

    //  BASIC SAVE
    public void saveHistory(Long userId, Long videoId) {

        Optional<WatchHistory> existing =
                repo.findByUserIdAndVideoId(userId, videoId);

        if (existing.isPresent()) {
            WatchHistory h = existing.get();
            h.setWatchedAt(LocalDateTime.now(ZONE));
            repo.save(h);
        } else {
            WatchHistory h = new WatchHistory();
            h.setUserId(userId);
            h.setVideoId(videoId);
            h.setWatchedAt(LocalDateTime.now(ZONE));
            repo.save(h);
        }
    }

    public List<WatchHistory> getUserHistory(Long userId) {
        return repo.findByUserIdOrderByWatchedAtDesc(userId);
    }

    //  SAVE WITH WATCH TIME + CATEGORY
    public void saveHistoryWithTime(Long userId, Long videoId, String category, int watchTime, int duration) {

        Optional<WatchHistory> existing =
                repo.findByUserIdAndVideoId(userId, videoId);

        WatchHistory h;

        if (existing.isPresent()) {
            h = existing.get();

            int total = h.getWatchTime() + watchTime;
            h.setWatchTime(total);

        } else {
            h = new WatchHistory();
            h.setUserId(userId);
            h.setVideoId(videoId);
            h.setWatchTime(watchTime);
        }

        h.setCategory(category);
        h.setDuration(duration);
        h.setWatchedAt(LocalDateTime.now());

        repo.save(h);

        System.out.println("✅ TOTAL WATCH TIME: " + h.getWatchTime());
    }

    // 🔥 CATEGORY ANALYTICS
    public List<Map<String, Object>> getAnalytics(Long userId) {

        List<Object[]> results = repo.getCategoryWiseTime(userId);

        List<Map<String, Object>> response = new ArrayList<>();

        for (Object[] row : results) {
            Map<String, Object> map = new HashMap<>();
            map.put("category", row[0]);
            map.put("totalTime", row[1]);
            response.add(map);
        }

        return response;
    }

    // 🔥 DATE FILTER ANALYTICS (FIXED TIMEZONE)
    public List<Map<String, Object>> getAnalyticsByDateFilter(Long userId, String filter) {

        LocalDateTime start;
        LocalDateTime end;

        LocalDate today = LocalDate.now(ZONE); // 🔥 FIX

        switch (filter) {

            case "today":
                start = today.atStartOfDay();
                end = today.atTime(23, 59, 59);
                break;

            case "yesterday":
                LocalDate yesterday = today.minusDays(1);
                start = yesterday.atStartOfDay();
                end = yesterday.atTime(23, 59, 59);
                break;

            case "month":
                start = today.withDayOfMonth(1).atStartOfDay();
                end = today.atTime(23, 59, 59);
                break;

            case "prevMonth":
                LocalDate firstDayPrevMonth = today.minusMonths(1).withDayOfMonth(1);
                LocalDate lastDayPrevMonth = today.withDayOfMonth(1).minusDays(1);

                start = firstDayPrevMonth.atStartOfDay();
                end = lastDayPrevMonth.atTime(23, 59, 59);
                break;

            case "year":
                start = today.withDayOfYear(1).atStartOfDay();
                end = today.atTime(23, 59, 59);
                break;

            case "prevYear":
                LocalDate firstDayPrevYear = today.minusYears(1).withDayOfYear(1);
                LocalDate lastDayPrevYear = today.withDayOfYear(1).minusDays(1);

                start = firstDayPrevYear.atStartOfDay();
                end = lastDayPrevYear.atTime(23, 59, 59);
                break;

            case "all":
                start = LocalDateTime.of(2000, 1, 1, 0, 0);
                end = LocalDateTime.now(ZONE); // 🔥 FIX
                break;

            default:
                start = today.atStartOfDay();
                end = today.atTime(23, 59, 59);
        }

        return repo.getAnalyticsBetween(userId, start, end);
    }


    public List<WatchHistory> getContinueLearning(Long userId) {

        List<WatchHistory> all = repo.findByUserIdOrderByWatchedAtDesc(userId);

        return all.stream()
                .filter(v -> v.getWatchTime() > 0 && v.getWatchTime() < v.getDuration())
                .sorted((a, b) -> b.getWatchedAt().compareTo(a.getWatchedAt()))
                .toList();
    }
}