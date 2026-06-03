package com.thinktube.thinktube_backend.service;

import com.thinktube.thinktube_backend.entity.Channel;
import com.thinktube.thinktube_backend.entity.Video;
import com.thinktube.thinktube_backend.enums.ContentType;
import com.thinktube.thinktube_backend.enums.Privacy;
import com.thinktube.thinktube_backend.repository.ChannelRepository;
import com.thinktube.thinktube_backend.repository.QuizRepository;
import com.thinktube.thinktube_backend.repository.VideoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class VideoService {

    private final VideoRepository videoRepository;
    private final ChannelRepository channelRepository;
    private  final QuizRepository quizRepository;

    private final AudioService audioService;

    // Absolute paths
    private final String VIDEO_DIR = "E:/ThinkTube/uploads/videos/";
    private final String THUMB_DIR = "E:/ThinkTube/uploads/thumbnails/";

    public Video uploadVideo(
            String title,
            String description,
            String category,
            String language,
            String transcript,
            List<String> tags,
            Privacy privacy,
            ContentType contentType,
            MultipartFile videoFile,
            MultipartFile thumbnailFile,
            Long channelId
    ) throws Exception {

        //  1. Validate files
        if (videoFile.isEmpty() || thumbnailFile.isEmpty()) {
            throw new RuntimeException("Video or Thumbnail is missing ❌");
        }

        //  2. Get Channel
        Channel channel = channelRepository.findById(channelId)
                .orElseThrow(() -> new RuntimeException("Channel not found ❌"));

        //  3. Create folders
        new File(VIDEO_DIR).mkdirs();
        new File(THUMB_DIR).mkdirs();

        // ================= VIDEO =================
        String videoName = UUID.randomUUID() + "_" + videoFile.getOriginalFilename();
        Path videoPath = Paths.get(VIDEO_DIR + videoName);

        Files.copy(videoFile.getInputStream(), videoPath, StandardCopyOption.REPLACE_EXISTING);

        // ================= THUMBNAIL =================
        String thumbName = UUID.randomUUID() + "_" + thumbnailFile.getOriginalFilename();
        Path thumbPath = Paths.get(THUMB_DIR + thumbName);

        Files.copy(thumbnailFile.getInputStream(), thumbPath, StandardCopyOption.REPLACE_EXISTING);

        // ================= SAVE DB =================
        Video video = Video.builder()
                .title(title)
                .description(description)
                .category(category)
                .language(language)
                .transcript(transcript)
                .tags(tags)
                .privacy(privacy)
                .contentType(contentType)

                //  IMPORTANT
                .channel(channel)

                //  store relative path
                .videoUrl("videos/" + videoName)
                .thumbnailUrl("thumbnails/" + thumbName)

                .originalFileName(videoFile.getOriginalFilename())
                .fileSize(videoFile.getSize())
                .build();

        Video savedVideo = videoRepository.save(video);

       //  FULL VIDEO PATH
        String fullVideoPath = VIDEO_DIR + videoName;

        //  HLS CONVERT + ERROR CHECK
//        String hlsPath = audioService.convertToHLS(fullVideoPath, savedVideo.getId());
//
//        if (hlsPath == null) {
//            System.out.println("❌ HLS conversion failed for videoId: " + savedVideo.getId());
//        } else {
//            System.out.println("✅ HLS created: " + hlsPath);
//        }

        audioService.convertToHLSAsync(fullVideoPath, savedVideo.getId());

        System.out.println("✅ HLS conversion started in background");


        return savedVideo;
    }



    public List<Video> getVideosByUser(Long userId) {
        return videoRepository.findByChannel_User_Id(userId);
    }

    @Transactional
    public void deleteVideo(Long id) {
        Video video = videoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Video not found"));

        quizRepository.deleteByVideoId(id);

        //  Full path
        String videoPath = VIDEO_DIR + video.getVideoUrl().replace("videos/", "");
        String thumbPath = THUMB_DIR + video.getThumbnailUrl().replace("thumbnails/", "");

        //  Delete video file
        File videoFile = new File(videoPath);
        if (videoFile.exists()) {
            videoFile.delete();
        }

        //  Delete thumbnail
        File thumbFile = new File(thumbPath);
        if (thumbFile.exists()) {
            thumbFile.delete();
        }

        //  DB delete
        videoRepository.delete(video);
    }


    public List<Video> getAllVideos() {
        return videoRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
    }



    public Video getVideoById(Long id) {
        return videoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Video not found"));
    }


    public void incrementViews(Long id) {
        Video video = videoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Video not found"));

        video.setViews(video.getViews() + 1);
        videoRepository.save(video);
    }


    public Page<Video> getVideosWithPagination(int page, int size) {
        return videoRepository.findAll(PageRequest.of(page, size));
    }


    //edit videos
    public Video updateVideo(
            Long id,
            String title,
            String description,
            String category,
            String privacy,
            String contentType,
            String language,
            MultipartFile thumbnail
    ) throws IOException {

        Video v = videoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Video not found with id: " + id));

        //  update basic fields
        v.setTitle(title);
        v.setDescription(description);
        v.setCategory(category);
        try {
            v.setPrivacy(Privacy.valueOf(privacy.toUpperCase()));
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid privacy value: " + privacy);
        }

        try {
            v.setContentType(ContentType.valueOf(contentType.toUpperCase()));
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid contentType value: " + contentType);
        }
        v.setLanguage(language);

        //  IMPORTANT PATH (match with WebConfig)
        String THUMB_DIR = "E:/ThinkTube/uploads/thumbnails/";

        if (thumbnail != null && !thumbnail.isEmpty()) {

            Files.createDirectories(Paths.get(THUMB_DIR));

            //  safe filename
            String originalName = Paths.get(thumbnail.getOriginalFilename())
                    .getFileName().toString();

            String fileName = UUID.randomUUID() + "_" + originalName;

            Path filePath = Paths.get(THUMB_DIR + fileName);

            // save file
            Files.copy(thumbnail.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            //  DEBUG (IMPORTANT)
            System.out.println("Saved thumbnail: " + filePath);

            //  correct path for frontend
            v.setThumbnailUrl("thumbnails/" + fileName);
        }

        return videoRepository.save(v);
    }

}