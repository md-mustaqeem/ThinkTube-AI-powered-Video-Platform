package com.thinktube.thinktube_backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
public class GeminiService {

    @Value("${gemini.api.key}")
    private String API_KEY;

    public String generateQuiz(String transcript) {

        if (transcript == null || transcript.trim().isEmpty()) {
            throw new RuntimeException("Transcript is empty");
        }

        String safeTranscript = transcript.length() > 3000
                ? transcript.substring(0, 3000)
                : transcript;

        String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + API_KEY;

        String prompt = """
             You are an AI quiz generator.

             TASK:
             - Understand the transcript (it may be in Hindi, English, or mixed language)
             - Convert it into clear English meaning
             - Then generate 5 MCQ questions

             RULES:
            - Questions must be based on the meaning of transcript
            - Improve clarity if needed
            - Do NOT copy raw lines

            FORMAT (STRICT JSON):
            [
              {
                   "question": "",
                   "options": ["", "", "", ""],
                   "correctAnswer": ""
              }
            ]

         TRANSCRIPT:
         """ + safeTranscript;

        RestTemplate rt = new RestTemplate();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> body = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(
                                Map.of("text", prompt)
                        ))
                )
        );

        HttpEntity<Map<String, Object>> request =
                new HttpEntity<>(body, headers);

        ResponseEntity<String> response =
                rt.postForEntity(url, request, String.class);

        try {
            String responseBody = response.getBody();

            System.out.println("=== GEMINI RAW RESPONSE ===");
            System.out.println(responseBody);

            if (responseBody == null || responseBody.isEmpty()) {
                throw new RuntimeException("Empty response from Gemini");
            }

            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(responseBody);

            JsonNode candidates = root.path("candidates");

            // 🔥 SAFE CHECK
            if (!candidates.isArray() || candidates.size() == 0) {
                throw new RuntimeException("No candidates found");
            }

            JsonNode parts = candidates.get(0)
                    .path("content")
                    .path("parts");

            if (!parts.isArray() || parts.size() == 0) {
                throw new RuntimeException("No parts in response");
            }

            String text = parts.get(0)
                    .path("text")
                    .asText();

            if (text == null || text.isEmpty()) {
                throw new RuntimeException("Empty quiz generated");
            }

            // 🔥 CLEAN JSON
            String cleaned = text
                    .replace("```json", "")
                    .replace("```", "")
                    .replaceAll("^[^{\\[]*", "")
                    .trim();

            System.out.println("=== FINAL QUIZ ===");
            System.out.println(cleaned);

            return cleaned;

        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("Gemini parsing failed: " + e.getMessage());
        }
    }
}

















//package com.thinktube.thinktube_backend.service;
//
//import com.fasterxml.jackson.databind.JsonNode;
//import com.fasterxml.jackson.databind.ObjectMapper;
//import org.springframework.beans.factory.annotation.Value;
//import org.springframework.http.*;
//        import org.springframework.stereotype.Service;
//import org.springframework.web.client.RestTemplate;
//
//import java.util.List;
//import java.util.Map;
//
//@Service
//public class GeminiService {
//
//    @Value("${gemini.api.key}")
//    private String API_KEY;
//
//    public String generateQuiz(String transcript) {
//
//        if (transcript == null || transcript.trim().isEmpty()) {
//            throw new RuntimeException("Transcript is empty");
//        }
//
//        String safeTranscript = transcript.length() > 5000
//                ? transcript.substring(0, 5000)
//                : transcript;
//
//        String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + API_KEY;
//
//        String prompt = """
//You are an AI quiz generator.
//
//TASK:
//- Understand the transcript (it may be in Hindi, English, or mixed language)
//- Convert it into clear English meaning
//- Then generate 5 MCQ questions
//
//RULES:
//- Questions must be based on the meaning of transcript
//- Improve clarity if needed
//- Do NOT copy raw lines
//
//FORMAT (STRICT JSON):
//[
//  {
//    "question": "",
//    "options": ["", "", "", ""],
//    "correctAnswer": ""
//  }
//]
//
//TRANSCRIPT:
//""" + safeTranscript;
//
//        RestTemplate rt = new RestTemplate();
//
//        HttpHeaders headers = new HttpHeaders();
//        headers.setContentType(MediaType.APPLICATION_JSON);
//
//        Map<String, Object> body = Map.of(
//                "contents", List.of(
//                        Map.of("parts", List.of(
//                                Map.of("text", prompt)
//                        ))
//                )
//        );
//
//        HttpEntity<Map<String, Object>> request =
//                new HttpEntity<>(body, headers);
//
//        ResponseEntity<String> response =
//                rt.postForEntity(url, request, String.class);
//
//        try {
//            String responseBody = response.getBody();
//
//            System.out.println("=== GEMINI RAW RESPONSE ===");
//            System.out.println(responseBody);
//
//            if (responseBody == null || responseBody.isEmpty()) {
//                throw new RuntimeException("Empty response from Gemini");
//            }
//
//            ObjectMapper mapper = new ObjectMapper();
//            JsonNode root = mapper.readTree(responseBody);
//
//            JsonNode candidates = root.path("candidates");
//
//            // 🔥 SAFE CHECK
//            if (!candidates.isArray() || candidates.size() == 0) {
//                throw new RuntimeException("No candidates found");
//            }
//
//            JsonNode parts = candidates.get(0)
//                    .path("content")
//                    .path("parts");
//
//            if (!parts.isArray() || parts.size() == 0) {
//                throw new RuntimeException("No parts in response");
//            }
//
//            String text = parts.get(0)
//                    .path("text")
//                    .asText();
//
//            if (text == null || text.isEmpty()) {
//                throw new RuntimeException("Empty quiz generated");
//            }
//
//            // 🔥 CLEAN JSON
//            String cleaned = text
//                    .replace("```json", "")
//                    .replace("```", "")
//                    .replaceAll("^[^{\\[]*", "")
//                    .trim();
//
//            System.out.println("=== FINAL QUIZ ===");
//            System.out.println(cleaned);
//
//            return cleaned;
//
//        } catch (Exception e) {
//            e.printStackTrace();
//            throw new RuntimeException("Gemini parsing failed: " + e.getMessage());
//        }
//    }
//}