package com.thinktube.thinktube_backend.service;

import com.thinktube.thinktube_backend.entity.Comment;
import com.thinktube.thinktube_backend.entity.Video;
import com.thinktube.thinktube_backend.repository.CommentRepository;
import com.thinktube.thinktube_backend.repository.VideoRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CommentService {

    private final CommentRepository commentRepo;
    private final VideoRepository videoRepo;

    public CommentService(CommentRepository commentRepo, VideoRepository videoRepo) {
        this.commentRepo = commentRepo;
        this.videoRepo = videoRepo;
    }

    // ➕ Add Comment / Reply
    public Comment addComment(Comment comment) {

        if (comment.getVideo() == null || comment.getVideo().getId() == null) {
            throw new RuntimeException("Video ID missing");
        }

        // 🔗 Attach video
        Video video = videoRepo.findById(comment.getVideo().getId())
                .orElseThrow(() -> new RuntimeException("Video not found"));

        comment.setVideo(video);

        // 🔥 DEBUG (check karo aa raha ya nahi)
        System.out.println("Profile Image: " + comment.getProfileImage());

        // 🔥 SAFE FALLBACK (optional but best)
        if (comment.getProfileImage() == null) {
            comment.setProfileImage("https://i.pravatar.cc/150?img=5");
        }

        return commentRepo.save(comment);
    }

    // 📥 Get comments (top-level only)
    public List<Comment> getComments(Long videoId) {

        Video video = videoRepo.findById(videoId)
                .orElseThrow(() -> new RuntimeException("Video not found"));

        return commentRepo.findByVideoAndParentIsNullOrderByCreatedAtDesc(video);
    }

    // 👍 Like comment
    public Comment likeComment(Long commentId) {
        Comment comment = commentRepo.findById(commentId)
                .orElseThrow(() -> new RuntimeException("Comment not found"));

        //  FIX
        if (comment.getLikes() == null) {
            comment.setLikes(0L);
        }

        comment.setLikes(comment.getLikes() + 1);

        return commentRepo.save(comment);
    }

    // ❌ Delete comment (optional)
    public void deleteComment(Long id) {
        commentRepo.deleteById(id);
    }

    public Comment replyToComment(Comment comment, Long videoId, Long parentId) {

        Comment parent = commentRepo.findById(parentId)
                .orElseThrow(() -> new RuntimeException("Parent not found"));

        Video video = videoRepo.findById(videoId)
                .orElseThrow(() -> new RuntimeException("Video not found"));

        comment.setParent(parent);
        comment.setVideo(video);

        return commentRepo.save(comment);
    }
}