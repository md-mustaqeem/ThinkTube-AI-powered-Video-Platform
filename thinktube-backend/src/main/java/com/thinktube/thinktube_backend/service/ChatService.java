package com.thinktube.thinktube_backend.service;

import okhttp3.*;
import org.json.JSONArray;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class ChatService {

    @Value("${openai.api.key}")
    private String apiKey;

    private final OkHttpClient client = new OkHttpClient();

    public String getResponse(String message) {

        try {

            //  Request JSON
            JSONObject json = new JSONObject();
            json.put("model", "gpt-4o-mini");

            JSONArray messages = new JSONArray();

            JSONObject user = new JSONObject();
            user.put("role", "user");
            user.put("content", message);

            messages.put(user);
            json.put("messages", messages);

            // 🔹 Request Body
            RequestBody body = RequestBody.create(
                    json.toString(),
                    MediaType.parse("application/json")
            );

            // HTTP Request
            Request request = new Request.Builder()
                    .url("https://api.openai.com/v1/chat/completions")
                    .post(body)
                    .addHeader("Authorization", "Bearer " + apiKey.trim())
                    .addHeader("Content-Type", "application/json")
                    .build();

            Response response = client.newCall(request).execute();

            String responseBody = response.body().string();

            //  DEBUG (important)
            System.out.println("FULL API RESPONSE: " + responseBody);

            JSONObject resJson = new JSONObject(responseBody);

            //  ERROR HANDLE
            if (!resJson.has("choices")) {
                return "❌ API Error: " + resJson.toString();
            }

            JSONArray choices = resJson.getJSONArray("choices");

            return choices
                    .getJSONObject(0)
                    .getJSONObject("message")
                    .getString("content");

        } catch (Exception e) {
            e.printStackTrace();
            return "❌ Exception: " + e.getMessage();
        }
    }
}