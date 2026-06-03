package com.thinktube.thinktube_backend.controller;

import com.thinktube.thinktube_backend.entity.Comment;
import com.thinktube.thinktube_backend.service.CommentService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/comments")
@CrossOrigin
public class CommentController {

    private final CommentService service;

    public CommentController(CommentService service) {
        this.service = service;
    }

    // ➕ Add Comment
    @PostMapping
    public Comment addComment(@RequestBody Comment comment) {
        return service.addComment(comment);
    }

    // 📥 Get Comments
    @GetMapping("/{videoId}")
    public List<Comment> getComments(@PathVariable Long videoId) {
        return service.getComments(videoId);
    }

    // 👍 Like Comment
    @PutMapping("/like/{id}")
    public Comment likeComment(@PathVariable Long id) {
        return service.likeComment(id);
    }

    // ❌ Delete Comment
    @DeleteMapping("/{id}")
    public String deleteComment(@PathVariable Long id) {
        service.deleteComment(id);
        return "Comment deleted successfully";
    }


    @PostMapping("/reply")
    public Comment reply(@RequestBody Map<String, Object> body) {

        Long videoId = Long.valueOf(body.get("videoId").toString());
        Long parentId = Long.valueOf(body.get("parentId").toString());

        Comment comment = new Comment();
        comment.setContent(body.get("content").toString());
        comment.setUserId(Long.valueOf(body.get("userId").toString()));
        comment.setUsername(body.get("username").toString());
        comment.setProfileImage((String) body.get("profileImage"));

        return service.replyToComment(comment, videoId, parentId);
    }
}