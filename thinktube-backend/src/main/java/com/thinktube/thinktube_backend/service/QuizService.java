package com.thinktube.thinktube_backend.service;

import com.thinktube.thinktube_backend.entity.Quiz;
import com.thinktube.thinktube_backend.repository.QuizRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

@Service
@RequiredArgsConstructor
public class QuizService {

    private final QuizRepository quizRepository;

    //  CHECK QUIZ GENERATED OR NOT
    public boolean isQuizGenerated(Long videoId) {
        return quizRepository.existsByVideo_Id(videoId);
    }

    public String getQuiz(Long videoId) {

        List<Quiz> quizzes = quizRepository.findByVideo_Id(videoId);

        if (quizzes.isEmpty()) {
            throw new RuntimeException("Quiz not found");
        }

        // latest quiz
        Quiz latest = quizzes.get(quizzes.size() - 1);

        return latest.getQuestionsJson();
    }
}