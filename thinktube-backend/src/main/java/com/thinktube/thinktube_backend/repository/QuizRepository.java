package com.thinktube.thinktube_backend.repository;

import com.thinktube.thinktube_backend.entity.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QuizRepository extends JpaRepository<Quiz, Long> {

    //  MULTIPLE SUPPORT (FIXED)
    List<Quiz> findByVideo_Id(Long videoId);

    //  EXISTS CHECK
    boolean existsByVideo_Id(Long videoId);

    void deleteByVideoId(Long videoId);
}