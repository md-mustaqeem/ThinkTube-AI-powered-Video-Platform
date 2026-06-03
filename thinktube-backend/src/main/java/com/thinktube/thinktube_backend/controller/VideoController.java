package com.thinktube.thinktube_backend.controller;

import com.thinktube.thinktube_backend.entity.Video;
import com.thinktube.thinktube_backend.enums.ContentType;
import com.thinktube.thinktube_backend.enums.Privacy;
import com.thinktube.thinktube_backend.service.VideoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/api/videos")
@RequiredArgsConstructor
public class VideoController {

    private final VideoService videoService;

    @PostMapping(value = "/upload", consumes = "multipart/form-data")
    public ResponseEntity<?> uploadVideo(

            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam("category") String category,
            @RequestParam("language") String language,

            @RequestParam(value = "transcript", required = false) String transcript,

            @RequestParam("privacy") String privacy,
            @RequestParam("contentType") String contentType,

            @RequestParam("tags") String tags,

            @RequestParam("video") MultipartFile video,
            @RequestParam("thumbnail") MultipartFile thumbnail,
            @RequestParam("channelId") Long channelId
    ) {
        try {

            //  Convert enums safely
            Privacy privacyEnum = Privacy.valueOf(privacy.toUpperCase());
            ContentType contentTypeEnum = ContentType.valueOf(contentType.toUpperCase());

            //  Convert tags string → List
            List<String> tagList = Arrays.stream(tags.split(","))
                    .map(String::trim)
                    .filter(tag -> !tag.isEmpty())
                    .toList();

            Video savedVideo = videoService.uploadVideo(
                    title,
                    description,
                    category,
                    language,
                    transcript,
                    tagList,
                    privacyEnum,
                    contentTypeEnum,
                    video,
                    thumbnail,
                    channelId
            );

            return ResponseEntity.ok(savedVideo);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body("Invalid enum value (privacy/contentType)");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Video>> getVideosByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(videoService.getVideosByUser(userId));
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<String> deleteVideo(@PathVariable Long id) {
        videoService.deleteVideo(id);
        return ResponseEntity.ok("Video deleted successfully");
    }

    @GetMapping
    public ResponseEntity<List<Video>> getAllVideos() {
        return ResponseEntity.ok(videoService.getAllVideos());
    }


    @GetMapping("/{id}")
    public ResponseEntity<Video> getVideoById(@PathVariable Long id) {
        return ResponseEntity.ok(videoService.getVideoById(id));
    }


    @PutMapping("/view/{id}")
    public ResponseEntity<String> incrementViews(@PathVariable Long id) {
        videoService.incrementViews(id);
        return ResponseEntity.ok("View updated");
    }



    @GetMapping("/page")
    public ResponseEntity<?> getVideosWithPagination(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(videoService.getVideosWithPagination(page, size));
    }


    //aajka code


    //editvideo
    @PutMapping(value = "/{id}", consumes = "multipart/form-data")
    public ResponseEntity<?> updateVideo(
            @PathVariable Long id,
            @RequestParam String title,
            @RequestParam String description,
            @RequestParam String category,
            @RequestParam String privacy,
            @RequestParam String contentType,
            @RequestParam String language,
            @RequestParam(value = "thumbnail", required = false) MultipartFile thumbnail
    ) {
        try {
            Video updated = videoService.updateVideo(
                    id,
                    title,
                    description,
                    category,
                    privacy,
                    contentType,
                    language,
                    thumbnail
            );
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}