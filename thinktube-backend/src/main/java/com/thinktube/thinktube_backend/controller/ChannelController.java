package com.thinktube.thinktube_backend.controller;

import com.thinktube.thinktube_backend.entity.Channel;
import com.thinktube.thinktube_backend.entity.Video;
import com.thinktube.thinktube_backend.repository.VideoRepository;
import com.thinktube.thinktube_backend.repository.WatchHistoryRepository;
import com.thinktube.thinktube_backend.service.ChannelService;
import com.thinktube.thinktube_backend.service.VideoLikeService;
import com.thinktube.thinktube_backend.service.VideoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/channels")
@CrossOrigin
public class ChannelController {

    @Autowired
    private ChannelService channelService;

    @Autowired
    private VideoService videoService;

    @Autowired
    private VideoLikeService likeService;

    @Autowired
    private WatchHistoryRepository watchHistoryRepository;





    @PostMapping("/create")
    public org.springframework.http.ResponseEntity<Channel> createChannel(
            @RequestParam("channelName") String channelName,
            @RequestParam("handle") String handle,
            @RequestParam("userId") Long userId,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "channelType", required = false) String channelType,
            @RequestParam(value = "logo", required = false) MultipartFile logo,
            @RequestParam(value = "banner", required = false) MultipartFile banner
    ) {

        Channel channel = channelService.createChannel(
                channelName,
                handle,
                description,
                channelType,
                logo,
                banner,
                userId
        );

        return org.springframework.http.ResponseEntity.ok(channel); // 🔥 IMPORTANT
    }


    @GetMapping("/user/{userId}")
    public Channel getChannelByUser(@PathVariable Long userId) {
        return channelService.getChannelByUserId(userId);
    }


    @PutMapping("/update/{id}")
    public Channel updateChannel(
            @PathVariable Long id,
            @RequestParam("channelName") String channelName,
            @RequestParam("handle") String handle,
            @RequestParam("description") String description,
            @RequestParam("channelType") String channelType,
            @RequestParam(value = "logo", required = false) MultipartFile logo,
            @RequestParam(value = "banner", required = false) MultipartFile banner
    ) {
        return channelService.updateChannel(
                id,
                channelName,
                handle,
                description,
                channelType,
                logo,
                banner
        );
    }


    @PutMapping("/subscribe/{channelId}")
    public Long subscribe(@PathVariable Long channelId, @RequestParam Long userId) {
        return channelService.subscribe(channelId, userId);
    }

    @PutMapping("/unsubscribe/{channelId}")
    public Long unsubscribe(@PathVariable Long channelId, @RequestParam Long userId) {
        return channelService.unsubscribe(channelId, userId);
    }


    @GetMapping("/{id}")
    public Channel getChannelById(@PathVariable Long id) {
        return channelService.getChannelById(id);
    }

//    @GetMapping("/channel/{channelId}")
//    public List<Video> getVideosByChannel(@PathVariable Long channelId) {
//        return channelService.getVideosByChannelId(channelId);
//    }

    @GetMapping("/channel/{channelId}")
    public List<Map<String, Object>> getVideosByChannel(@PathVariable Long channelId) {

        List<Video> videos = channelService.getVideosByChannelId(channelId);

        return videos.stream().map(video -> {

            long likes = likeService.getLikes(video.getId());
            long dislikes = likeService.getDislikes(video.getId());

            long watchTime = watchHistoryRepository.sumWatchTimeByVideoId(video.getId());

            Map<String, Object> map = new java.util.HashMap<>();

            map.put("id", video.getId());
            map.put("title", video.getTitle());
            map.put("thumbnailUrl", video.getThumbnailUrl());
            map.put("views", video.getViews());
            map.put("likes", likes);
            map.put("dislikes", dislikes);
            map.put("watchTime", watchTime);

            return map;

        }).collect(java.util.stream.Collectors.toList());
    }


    @GetMapping("/is-subscribed")
    public boolean isSubscribed(
            @RequestParam Long userId,
            @RequestParam Long channelId
    ) {
        return channelService.isSubscribed(userId, channelId);
    }


    @GetMapping("/subscribed/{userId}")
    public List<Channel> getSubscribedChannels(@PathVariable Long userId) {
        return channelService.getSubscribedChannels(userId);
    }
}