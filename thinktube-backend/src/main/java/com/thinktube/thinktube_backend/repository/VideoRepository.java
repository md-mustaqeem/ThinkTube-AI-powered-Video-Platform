package com.thinktube.thinktube_backend.repository;

import com.thinktube.thinktube_backend.entity.Video;
import com.thinktube.thinktube_backend.enums.ContentType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface VideoRepository extends JpaRepository<Video, Long> {

    List<Video> findByChannel_User_Id(Long userId);

    List<Video> findByChannel_Id(Long channelId);

}