package com.thinktube.thinktube_backend.controller;

import com.thinktube.thinktube_backend.service.ChatService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    @PostMapping("/ai")
    public String chat(@RequestBody Map<String, String> body) {
        return chatService.getResponse(body.get("message"));
    }
}