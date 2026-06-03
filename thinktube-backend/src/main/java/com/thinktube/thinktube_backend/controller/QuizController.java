
package com.thinktube.thinktube_backend.controller;

import com.thinktube.thinktube_backend.entity.Quiz;
import com.thinktube.thinktube_backend.entity.Video;
import com.thinktube.thinktube_backend.repository.QuizRepository;
import com.thinktube.thinktube_backend.repository.VideoRepository;
import com.thinktube.thinktube_backend.service.AudioService;
import com.thinktube.thinktube_backend.service.GeminiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/quiz")
@RequiredArgsConstructor
public class QuizController {

    private final VideoRepository videoRepository;
    private final QuizRepository quizRepository;
    private final AudioService audioService;
    private final GeminiService geminiService;

    // ✅ GENERATE QUIZ
    @PostMapping("/generate/{videoId}")
    public ResponseEntity<String> generateQuiz(@PathVariable Long videoId) {

        Video video = videoRepository.findById(videoId)
                .orElseThrow(() -> new RuntimeException("Video not found"));

        // 🔥 DEBUG
        System.out.println("===== DEBUG VIDEO DATA =====");
        System.out.println("CATEGORY: " + video.getCategory());
        System.out.println("PRIVACY: " + video.getPrivacy());
        System.out.println("TYPE: " + video.getContentType());
        System.out.println("VIDEO URL: " + video.getVideoUrl());
        System.out.println("===========================");

        // ✅ FLEXIBLE CONDITION
        boolean allowed =
                video.getCategory() != null &&
                        (
                                video.getCategory().toLowerCase().contains("education") ||
                                        video.getCategory().toLowerCase().contains("program")
                        )
                        &&
                        (
                                video.getPrivacy() == com.thinktube.thinktube_backend.enums.Privacy.PUBLIC ||
                                        video.getPrivacy() == com.thinktube.thinktube_backend.enums.Privacy.UNLISTED
                        )
                        &&
                        video.getContentType() == com.thinktube.thinktube_backend.enums.ContentType.VIDEO;

        if (!allowed) {
            return ResponseEntity.badRequest()
                    .body("Quiz is Generating Education & Programming Only");
        }

        //  DUPLICATE PREVENT
        if (quizRepository.existsByVideo_Id(videoId)) {
            return ResponseEntity.ok("Quiz already exists");
        }

        try {
            String videoPath = "E:/ThinkTube/uploads/videos/" +
                    video.getVideoUrl().replace("videos/", "");

            System.out.println("VIDEO PATH: " + videoPath);

            // ✅ AUDIO
            String audioPath = audioService.extractAudio(videoPath);

            if (audioPath == null) {
                return ResponseEntity.internalServerError()
                        .body("❌ Audio extraction failed");
            }

            // ✅ TRANSCRIPT  Python (Whisper) → text banata hai
            String transcript = audioService.convertToText(audioPath);

            if (transcript.length() > 5000) {
                transcript = transcript.substring(0, 5000);
            }

            if (transcript == null || transcript.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body("❌ No speech in video");
            }

            System.out.println("TRANSCRIPT: " + transcript);

            // ✅ QUIZ
            String quiz = geminiService.generateQuiz(transcript);

            if (quiz == null || quiz.isEmpty()) {
                return ResponseEntity.internalServerError()
                        .body("❌ Quiz generation failed");
            }

            Quiz quizEntity = Quiz.builder()
                    .video(video)
                    .questionsJson(quiz)
                    .build();

            quizRepository.save(quizEntity);

            return ResponseEntity.ok("Quiz Generated ✅");

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError()
                    .body("❌ Error generating quiz");
        }
    }

    // ✅ GET QUIZ (FIXED - NO DUPLICATE ERROR)
    @GetMapping("/{videoId}")
    public ResponseEntity<?> getQuiz(@PathVariable Long videoId) {

        List<Quiz> quizzes = quizRepository.findByVideo_Id(videoId);

        if (quizzes.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        // latest quiz
        Quiz latest = quizzes.get(quizzes.size() - 1);

        return ResponseEntity.ok(latest.getQuestionsJson());
    }

    // ✅ CHECK QUIZ EXISTS
    @GetMapping("/check/{videoId}")
    public ResponseEntity<?> checkQuiz(@PathVariable Long videoId) {
        boolean exists = quizRepository.existsByVideo_Id(videoId);
        return ResponseEntity.ok(java.util.Map.of("generated", exists));
    }
}