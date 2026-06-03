package com.thinktube.thinktube_backend.service;

import com.thinktube.thinktube_backend.entity.Video;
import com.thinktube.thinktube_backend.repository.RecommendationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class RecommendationService {

    @Autowired
    private RecommendationRepository recommendationRepository;

    public List<Video> getRecommendedVideos(Video currentVideo) {

        Set<Video> result = new LinkedHashSet<>();

        String currentCategory = currentVideo.getCategory();

        // 🔥 stop words (IMPORTANT)
        List<String> stopWords = Arrays.asList(
                "the","is","for","and","with","this","that",
                "full","course","tutorial","video","in","on","of","hindi"
        );

        // 🔥 1. CONTENT BASED (MAIN LOGIC)
        if (currentVideo.getTitle() != null) {

            String[] words = currentVideo.getTitle().split(" ");

            for (String word : words) {

                word = word.trim().toLowerCase();

                // skip useless words
                if (word.length() < 3 || stopWords.contains(word)) continue;

                List<Video> contentVideos = recommendationRepository
                        .findByContentKeyword(word, currentVideo.getId());

                // 🔥 SAME CATEGORY FILTER (IMPORTANT)
                contentVideos.stream()
                        .filter(v -> v.getCategory() != null &&
                                v.getCategory().equalsIgnoreCase(currentCategory))
                        .limit(3)
                        .forEach(result::add);

                if (result.size() >= 10) break;
            }
        }

        // 🥈 2. SAME CHANNEL (same category only)
        if (result.size() < 10 && currentVideo.getChannel() != null) {

            List<Video> channelVideos = recommendationRepository
                    .findBySameChannel(currentVideo.getChannel().getId(), currentVideo.getId());

            channelVideos.stream()
                    .filter(v -> v.getCategory() != null &&
                            v.getCategory().equalsIgnoreCase(currentCategory))
                    .limit(10 - result.size())
                    .forEach(result::add);
        }

        // 🥉 3. TAG BASED (same category only)
        if (result.size() < 10 && currentVideo.getTags() != null && !currentVideo.getTags().isEmpty()) {

            List<Video> tagVideos = recommendationRepository
                    .findByTags(currentVideo.getTags(), currentVideo.getId());

            tagVideos.stream()
                    .filter(v -> v.getCategory() != null &&
                            v.getCategory().equalsIgnoreCase(currentCategory))
                    .limit(10 - result.size())
                    .forEach(result::add);
        }

        // 🔚 4. CATEGORY FALLBACK (already same category)
        if (result.size() < 10 && currentCategory != null) {

            List<Video> categoryVideos = recommendationRepository
                    .findByCategory(currentCategory, currentVideo.getId());

            result.addAll(categoryVideos.stream()
                    .limit(10 - result.size())
                    .toList());
        }

        return new ArrayList<>(result);
    }
}