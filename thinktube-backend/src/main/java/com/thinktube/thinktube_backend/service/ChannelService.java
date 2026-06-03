package com.thinktube.thinktube_backend.service;

import com.thinktube.thinktube_backend.entity.Channel;
import com.thinktube.thinktube_backend.entity.Subscription;
import com.thinktube.thinktube_backend.entity.User;
import com.thinktube.thinktube_backend.entity.Video;
import com.thinktube.thinktube_backend.repository.ChannelRepository;
import com.thinktube.thinktube_backend.repository.SubscriptionRepository;
import com.thinktube.thinktube_backend.repository.UserRepository;
import com.thinktube.thinktube_backend.repository.VideoRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.io.File;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ChannelService {

    @Autowired
    private ChannelRepository channelRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private VideoRepository videoRepository;

    @Autowired
    private SubscriptionRepository subscriptionRepo;


    public Channel createChannel(
            String channelName,
            String handle,
            String description,
            String channelType,
            MultipartFile logo,
            MultipartFile banner,
            Long userId
    ) {
        try {

            // ✅ get user
            User user = userRepository.findById(userId)
                    .orElseThrow(() ->
                            new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found")
                    );

            // ✅ check existing channel
            Channel existingChannel = channelRepository.findByUser(user);
            if (existingChannel != null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "User already has a channel"
                );
            }

            String uploadDir = "uploads/";
            File dir = new File(uploadDir);

            if (!dir.exists()) {
                dir.mkdirs();
            }

            String logoName = null;
            String bannerName = null;

            if (logo != null && !logo.isEmpty()) {
                logoName = System.currentTimeMillis() + "_" + logo.getOriginalFilename();
                Files.copy(logo.getInputStream(), Paths.get(uploadDir + logoName), StandardCopyOption.REPLACE_EXISTING);
            }

            if (banner != null && !banner.isEmpty()) {
                bannerName = System.currentTimeMillis() + "_" + banner.getOriginalFilename();
                Files.copy(banner.getInputStream(), Paths.get(uploadDir + bannerName), StandardCopyOption.REPLACE_EXISTING);
            }

            Channel channel = new Channel();
            channel.setChannelName(channelName);
            channel.setHandle(handle);
            channel.setDescription(description);
            channel.setChannelType(channelType);
            channel.setLogo(logoName);
            channel.setBanner(bannerName);
            channel.setUser(user);

            return channelRepository.save(channel);

        } catch (ResponseStatusException e) {
            throw e; // 👈 IMPORTANT
        } catch (Exception e) {
            e.printStackTrace();
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Something went wrong"
            );
        }
    }

    public Channel getChannelByUserId(Long userId) {
        return channelRepository.findByUserId(userId);
    }



    public Channel updateChannel(
            Long id,
            String channelName,
            String handle,
            String description,
            String channelType,
            MultipartFile logo,
            MultipartFile banner
    ) {
        try {

            // ✅ Find existing channel
            Channel channel = channelRepository.findById(id)
                    .orElseThrow(() ->
                            new ResponseStatusException(HttpStatus.NOT_FOUND, "Channel not found ❌")
                    );

            String uploadDir = "uploads/";
            File dir = new File(uploadDir);

            if (!dir.exists()) {
                dir.mkdirs();
            }

            // ✅ Update basic fields
            channel.setChannelName(channelName);
            channel.setHandle(handle);
            channel.setDescription(description);
            channel.setChannelType(channelType);

            // ✅ Update logo (optional)
            if (logo != null && !logo.isEmpty()) {
                String logoName = System.currentTimeMillis() + "_" + logo.getOriginalFilename();
                Files.copy(logo.getInputStream(), Paths.get(uploadDir + logoName), StandardCopyOption.REPLACE_EXISTING);
                channel.setLogo(logoName);
            }

            // ✅ Update banner (optional)
            if (banner != null && !banner.isEmpty()) {
                String bannerName = System.currentTimeMillis() + "_" + banner.getOriginalFilename();
                Files.copy(banner.getInputStream(), Paths.get(uploadDir + bannerName), StandardCopyOption.REPLACE_EXISTING);
                channel.setBanner(bannerName);
            }

            return channelRepository.save(channel);

        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            e.printStackTrace();
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Update failed ❌"
            );
        }
    }


    public Long subscribe(Long channelId, Long userId) {

        if (!subscriptionRepo.existsByUserIdAndChannelId(userId, channelId)) {

            Subscription sub = new Subscription();
            sub.setUserId(userId);
            sub.setChannelId(channelId);
            subscriptionRepo.save(sub);

            Channel channel = channelRepository.findById(channelId).orElseThrow();
            channel.setSubscribers(
                    (channel.getSubscribers() == null ? 0 : channel.getSubscribers()) + 1
            );
            channelRepository.save(channel);

            return channel.getSubscribers();
        }

        return channelRepository.findById(channelId).orElseThrow().getSubscribers();
    }

    @Transactional
    public Long unsubscribe(Long channelId, Long userId) {

        Channel channel = channelRepository.findById(channelId).orElseThrow();

        boolean exists = subscriptionRepo.existsByUserIdAndChannelId(userId, channelId);

        if (exists) {

            subscriptionRepo.deleteByUserIdAndChannelId(userId, channelId);

            // ✅ NULL SAFE FIX
            Long subs = channel.getSubscribers() == null ? 0L : channel.getSubscribers();

            if (subs > 0) {
                channel.setSubscribers(subs - 1);
            } else {
                channel.setSubscribers(0L);
            }

            channelRepository.save(channel);
        }

        return channel.getSubscribers();
    }


    public Channel getChannelById(Long id) {
        return channelRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(HttpStatus.NOT_FOUND, "Channel not found"));
    }


    public List<Video> getVideosByChannelId(Long channelId) {
        return videoRepository.findByChannel_Id(channelId);
    }

    public boolean isSubscribed(Long userId, Long channelId) {
        return subscriptionRepo.existsByUserIdAndChannelId(userId, channelId);
    }


    //aaj ka code

    public List<Channel> getSubscribedChannels(Long userId) {

        List<Subscription> subs = subscriptionRepo.findByUserId(userId);

        List<Long> channelIds = subs.stream()
                .map(Subscription::getChannelId)
                .collect(Collectors.toList());

        if (channelIds.isEmpty()) return List.of();

        return channelRepository.findByIdIn(channelIds);
    }
}