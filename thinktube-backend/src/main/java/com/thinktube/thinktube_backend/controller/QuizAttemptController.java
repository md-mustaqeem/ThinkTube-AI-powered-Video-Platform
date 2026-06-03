package com.thinktube.thinktube_backend.controller;

import com.thinktube.thinktube_backend.entity.QuizAttempt;
import com.thinktube.thinktube_backend.repository.QuizAttemptRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/quiz-attempt")
public class QuizAttemptController {

    @Autowired
    private QuizAttemptRepository repo;

    @PostMapping
    public QuizAttempt save(@RequestBody QuizAttempt attempt) {
        return repo.save(attempt);
    }

    @GetMapping("/user/{userId}")
    public List<QuizAttempt> getUserAttempts(@PathVariable Long userId) {
        return repo.findByUserId(userId);
    }
}