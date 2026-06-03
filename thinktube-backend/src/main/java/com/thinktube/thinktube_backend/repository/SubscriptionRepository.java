package com.thinktube.thinktube_backend.repository;

import com.thinktube.thinktube_backend.entity.Subscription;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;


public interface SubscriptionRepository extends JpaRepository<Subscription, Long> {

    boolean existsByUserIdAndChannelId(Long userId, Long channelId);

    void deleteByUserIdAndChannelId(Long userId, Long channelId);


    // ✅ aaj ka code
    List<Subscription> findByUserId(Long userId);
}