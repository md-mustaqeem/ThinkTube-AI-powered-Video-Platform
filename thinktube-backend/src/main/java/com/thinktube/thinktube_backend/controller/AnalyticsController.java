package com.thinktube.thinktube_backend.controller;

import com.thinktube.thinktube_backend.service.AnalyticsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin
public class AnalyticsController {

    @Autowired
    private AnalyticsService analyticsService;

    @GetMapping("/{userId}")
    public Map<String, Object> getDashboard(@PathVariable Long userId) {
        return analyticsService.getDashboard(userId);
    }
}