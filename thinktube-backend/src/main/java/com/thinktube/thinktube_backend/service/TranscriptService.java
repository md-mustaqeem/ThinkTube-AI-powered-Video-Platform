package com.thinktube.thinktube_backend.service;

import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.concurrent.TimeUnit;

@Service
public class TranscriptService {

    public String generateTranscript(String audioPath) {

        if (audioPath == null) return null;

        String transcript = "";

        try {
            ProcessBuilder pb = new ProcessBuilder(
                    "C:\\Users\\Quasimuddin\\AppData\\Local\\Programs\\Python\\Python312\\python.exe",
                    "E:/ThinkTube/thinktube-backend/transcribe.py",
                    audioPath
            );

            pb.redirectErrorStream(true);

            Process process = pb.start();

            BufferedReader reader = new BufferedReader(
                    new InputStreamReader(process.getInputStream())
            );

            StringBuilder output = new StringBuilder();
            String line;

            while ((line = reader.readLine()) != null) {
                System.out.println("PYTHON: " + line);
                output.append(line).append(" ");
            }

            //  TIMEOUT
            boolean finished = process.waitFor(20, TimeUnit.SECONDS);

            if (!finished) {
                process.destroy();
                System.out.println(" PYTHON TIMEOUT");
                return null;
            }

            transcript = output.toString().trim();

            if (transcript.isEmpty()) return null;

            System.out.println("=== TRANSCRIPT === " + transcript);

        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }

        return transcript;
    }
}