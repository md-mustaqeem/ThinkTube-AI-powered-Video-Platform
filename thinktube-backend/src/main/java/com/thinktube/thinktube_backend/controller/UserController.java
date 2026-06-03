package com.thinktube.thinktube_backend.controller;

import com.thinktube.thinktube_backend.entity.Channel;
import com.thinktube.thinktube_backend.entity.User;
import com.thinktube.thinktube_backend.repository.ChannelRepository;
import com.thinktube.thinktube_backend.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@CrossOrigin
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private ChannelRepository channelRepository;

    //  Create User
    @PostMapping("/save")
    public User createUser(
            @RequestParam("name") String name,
            @RequestParam("email") String email,
            @RequestParam("password") String password,
            @RequestParam("mobileNumber") String mobileNumber,
            @RequestParam("profilePic") MultipartFile file
    ) {
        try {
            String uploadDir = "uploads/";
            File uploadPath = new File(uploadDir);

            if (!uploadPath.exists()) {
                uploadPath.mkdirs();
            }

            //  FIXED PART
            String fileName = System.currentTimeMillis() + "_" + file.getOriginalFilename();
            Path filePath = Paths.get(uploadDir + fileName);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            User user = new User();
            user.setName(name);
            user.setEmail(email);
            user.setPassword(password);
            user.setMobileNumber(mobileNumber);

            user.setProfileImage(fileName);

            return userService.saveUser(user);

        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }


    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody User user) {

        User existingUser = userService.findByEmail(user.getEmail());

        if (existingUser == null) {
            return ResponseEntity.status(404).body("User not found ❌");
        }

        if (!existingUser.getPassword().equals(user.getPassword())) {
            return ResponseEntity.status(401).body("Invalid password ❌");
        }

        //  GET CHANNEL
        Channel channel = channelRepository.findByUserId(existingUser.getId());

        Long channelId = null;
        if (channel != null) {
            channelId = channel.getId();
        }

        //  RESPONSE
        Map<String, Object> response = new HashMap<>();
        response.put("id", existingUser.getId());
        response.put("name", existingUser.getName());
        response.put("email", existingUser.getEmail());
        response.put("mobileNumber", existingUser.getMobileNumber());
        response.put("profileImage", existingUser.getProfileImage());
        response.put("channelId", channelId);

        return ResponseEntity.ok(response);
    }

    // google login

    @PostMapping("/google-login")
    public ResponseEntity<?> googleLogin(@RequestBody Map<String, String> body) {
        try {
            String accessToken = body.get("token");

            // GOOGLE USER INFO API
            RestTemplate restTemplate = new RestTemplate();
            String url = "https://www.googleapis.com/oauth2/v3/userinfo?access_token=" + accessToken;

            Map<String, Object> googleData = restTemplate.getForObject(url, Map.class);

            String email = (String) googleData.get("email");
            String name = (String) googleData.get("name");
            String picture = (String) googleData.get("picture");

            // CHECK USER
            User existingUser = userService.findByEmail(email);

            if (existingUser == null) {
                // NEW USER
                User newUser = new User();
                newUser.setEmail(email);
                newUser.setName(name);
                newUser.setPassword("");
                newUser.setMobileNumber("");
                newUser.setProfileImage(picture);

                existingUser = userService.saveUser(newUser);

            } else {

                existingUser.setProfileImage(picture);
                existingUser = userService.saveUser(existingUser);
            }

            // CHANNEL FETCH
            Channel channel = channelRepository.findByUserId(existingUser.getId());

            Long channelId = null;
            if (channel != null) {
                channelId = channel.getId();
            }

            // RESPONSE
            Map<String, Object> response = new HashMap<>();
            response.put("id", existingUser.getId());
            response.put("name", existingUser.getName());
            response.put("email", existingUser.getEmail());
            response.put("mobileNumber", existingUser.getMobileNumber());
            response.put("profileImage", existingUser.getProfileImage());
            response.put("channelId", channelId);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Google Login Failed ❌");
        }
    }
}