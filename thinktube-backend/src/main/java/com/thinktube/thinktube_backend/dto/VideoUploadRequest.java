package com.thinktube.thinktube_backend.dto;

import lombok.Data;

import java.util.List;

@Data
public class VideoUploadRequest {

    private String title;
    private String description;
    private String category;
    private String language;
    private String transcript;

    private List<String> tags;
}
