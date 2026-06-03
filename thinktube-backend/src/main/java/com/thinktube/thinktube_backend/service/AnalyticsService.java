package com.thinktube.thinktube_backend.service;

import com.thinktube.thinktube_backend.entity.WatchHistory;
import com.thinktube.thinktube_backend.entity.QuizAttempt;
import com.thinktube.thinktube_backend.repository.WatchHistoryRepository;
import com.thinktube.thinktube_backend.repository.QuizAttemptRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    @Autowired
    private WatchHistoryRepository watchRepo;

    @Autowired
    private QuizAttemptRepository quizRepo;

    public Map<String, Object> getDashboard(Long userId) {

        List<WatchHistory> watchList = watchRepo.findByUserId(userId);
        List<QuizAttempt> quizList = quizRepo.findByUserId(userId);

        Map<String, Object> result = new HashMap<>();

        // =========================
        // 🔝 TOP CARDS
        // =========================

        int totalWatchTime = watchList.stream()
                .mapToInt(WatchHistory::getWatchTime)
                .sum();

        double avgScore = quizList.stream()
                .filter(q -> q.getTotal() > 0)
                .mapToDouble(q -> (q.getScore() * 10.0) / q.getTotal())
                .average()
                .orElse(0);

        int completedVideos = (int) watchList.stream()
                .filter(w -> w.getWatchTime() >= w.getDuration() * 0.8)
                .count();

        int streak = calculateStreak(watchList);

        result.put("totalWatchTime", totalWatchTime);
        result.put("avgScore", avgScore);
        result.put("completedVideos", completedVideos);
        result.put("streak", streak);

        // =========================
        // 💡 INSIGHTS (LATEST BASED)
        // =========================

        Map<Long, QuizAttempt> latestAttempts = quizList.stream()
                .collect(Collectors.toMap(
                        QuizAttempt::getVideoId,
                        q -> q,
                        (oldVal, newVal) -> newVal
                ));

        Map<Long, Double> topicScore = latestAttempts.values().stream()
                .filter(q -> q.getTotal() > 0)
                .collect(Collectors.toMap(
                        QuizAttempt::getVideoId,
                        q -> (q.getScore() * 10.0) / q.getTotal()
                ));

        List<String> weakTopics = topicScore.entrySet().stream()
                .filter(e -> e.getValue() <= 5)
                .map(e -> "Video " + e.getKey())
                .collect(Collectors.toList());

        // 📈 Improvement
        LocalDateTime now = LocalDateTime.now();

        int lastWeek = watchList.stream()
                .filter(w -> w.getWatchedAt().isAfter(now.minusDays(14)) &&
                        w.getWatchedAt().isBefore(now.minusDays(7)))
                .mapToInt(WatchHistory::getWatchTime)
                .sum();

        int thisWeek = watchList.stream()
                .filter(w -> w.getWatchedAt().isAfter(now.minusDays(7)))
                .mapToInt(WatchHistory::getWatchTime)
                .sum();

        double improvement = lastWeek == 0
                ? (thisWeek > 0 ? 100 : 0)
                : ((thisWeek - lastWeek) * 100.0 / lastWeek);

        String suggestion = weakTopics.isEmpty()
                ? "Great job! Move to next topic 🚀"
                : "Revise " + weakTopics.get(0);

        result.put("weakTopics", weakTopics);
        result.put("improvement", improvement);
        result.put("suggestion", suggestion);

        // =========================
        // 📊 GRAPHS
        // =========================

        Map<String, Integer> watchTrend = watchList.stream()
                .collect(Collectors.groupingBy(
                        w -> w.getWatchedAt().toLocalDate().toString(),
                        TreeMap::new,
                        Collectors.summingInt(WatchHistory::getWatchTime)
                ));

        Map<String, Double> quizPerformance = latestAttempts.values().stream()
                .filter(q -> q.getTotal() > 0)
                .collect(Collectors.toMap(
                        q -> "Video " + q.getVideoId(),
                        q -> (q.getScore() * 10.0) / q.getTotal()
                ));

        result.put("watchTrend", watchTrend);
        result.put("quizPerformance", quizPerformance);

        return result;
    }

    // 🔥 STREAK
    private int calculateStreak(List<WatchHistory> list) {

        Set<LocalDate> dates = list.stream()
                .map(w -> w.getWatchedAt().toLocalDate())
                .collect(Collectors.toSet());

        int streak = 0;
        LocalDate today = LocalDate.now();

        while (dates.contains(today.minusDays(streak))) {
            streak++;
        }

        return streak;
    }
}