package com.thinktube.thinktube_backend.service;

import com.thinktube.thinktube_backend.entity.Video;
import com.thinktube.thinktube_backend.enums.ContentType;
import com.thinktube.thinktube_backend.repository.SearchRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SearchService {

    private final SearchRepository searchRepository;

    public List<Video> searchVideos(
            String keyword,
            String category,
            String type,
            String language,
            String uploadTime
    ) {

        // ✅ keyword safe
        keyword = (keyword == null) ? "" : keyword.trim();

        // ✅ convert filters
        List<String> categories = toList(category);
        List<String> languages = toList(language);
        List<ContentType> types = convertToEnum(toList(type));

        // ✅ normalize
        categories = normalize(categories);
        languages = normalize(languages);

        // ✅ time filter
        LocalDateTime timeFilter = getTimeFilter(uploadTime);

        // 🔥 STEP 1: DB SEARCH (FAST)
        List<Video> videos = searchRepository.searchVideos(
                keyword,
                categories,
                types,
                languages,
                timeFilter
        );

        // 🔥 STEP 2: FUZZY MATCH (SMART)
        if (keyword == null || keyword.isBlank()) {
            return videos;
        }

        String finalKeyword = keyword.toLowerCase();

        return videos.stream()
                .filter(v ->
                        match(v.getTitle(), finalKeyword) ||
                                match(v.getDescription(), finalKeyword) ||
                                (v.getChannel() != null && match(v.getChannel().getChannelName(), finalKeyword)) ||
                                matchTags(v.getTags(), finalKeyword)
                )
                .toList();
    }

    // 🔥 helpers (existing + new)

    private List<String> toList(String value) {
        if (value == null || value.trim().isEmpty()) return null;

        return Arrays.stream(value.split(","))
                .map(String::trim)
                .filter(v -> !v.isEmpty())
                .toList();
    }

    private List<String> normalize(List<String> list) {
        if (list == null || list.isEmpty()) return null;

        return list.stream()
                .map(String::toLowerCase)
                .toList();
    }

    private List<ContentType> convertToEnum(List<String> types) {
        if (types == null || types.isEmpty()) return null;

        return types.stream()
                .map(t -> ContentType.valueOf(t.toUpperCase()))
                .toList();
    }

    private LocalDateTime getTimeFilter(String uploadTime) {
        if (uploadTime == null) return null;

        return switch (uploadTime) {
            case "30 min" -> LocalDateTime.now().minusMinutes(30);
            case "1 hour" -> LocalDateTime.now().minusHours(1);
            case "2 hour" -> LocalDateTime.now().minusHours(2);
            case "Recent" -> LocalDateTime.now().minusDays(1);
            default -> null;
        };
    }

    // 🔥 NEW METHODS (fuzzy search)

    private boolean match(String field, String query) {
        if (field == null) return false;

        field = field.toLowerCase();

        if (field.contains(query)) return true;

        String[] words = field.split(" ");
        for (String word : words) {
            if (levenshtein(word, query) <= 2) {
                return true;
            }
        }

        return false;
    }

    private boolean matchTags(List<String> tags, String query) {
        if (tags == null) return false;

        return tags.stream().anyMatch(tag -> match(tag, query));
    }

    private int levenshtein(String a, String b) {

        int lenA = a.length();
        int lenB = b.length();

        if (Math.abs(lenA - lenB) > 2) return 3;

        int[][] dp = new int[lenA + 1][lenB + 1];

        for (int i = 0; i <= lenA; i++) dp[i][0] = i;
        for (int j = 0; j <= lenB; j++) dp[0][j] = j;

        for (int i = 1; i <= lenA; i++) {
            for (int j = 1; j <= lenB; j++) {

                int cost = (a.charAt(i - 1) == b.charAt(j - 1)) ? 0 : 1;

                dp[i][j] = Math.min(
                        Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1),
                        dp[i - 1][j - 1] + cost
                );
            }
        }

        return dp[lenA][lenB];
    }
}