package com.thinktube.thinktube_backend.repository;

import com.thinktube.thinktube_backend.entity.Channel;
import com.thinktube.thinktube_backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChannelRepository extends JpaRepository<Channel, Long> {

    Channel findByUser(User user);

    Channel findByUserId(Long userId);


    // ✅ aaj ka code
    List<Channel> findByIdIn(List<Long> ids);
}
