package com.thinktube.thinktube_backend.repository;

import com.thinktube.thinktube_backend.entity.Comment;
import com.thinktube.thinktube_backend.entity.Video;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CommentRepository extends JpaRepository<Comment, Long> {

    List<Comment> findByVideoAndParentIsNullOrderByCreatedAtDesc(Video video);

    List<Comment> findByParent(Comment parent);
}