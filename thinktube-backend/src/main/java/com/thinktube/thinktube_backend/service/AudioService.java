package com.thinktube.thinktube_backend.service;

import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.File;
import java.io.InputStreamReader;

@Service
public class AudioService {

    //  STEP 1: Extract audio using FFmpeg
    public String extractAudio(String videoPath) {
        try {
//            String outputAudio = videoPath.replace(".mp4", ".wav");

            String outputAudio = videoPath.replaceAll("\\.(mp4|webm|mkv)$", "_audio.wav");

            //FFmpeg  Video → Audio convert  input.mp4  →  output.wav
            ProcessBuilder pb = new ProcessBuilder(
                    "ffmpeg",
                    "-i", videoPath,
                    "-ac", "1",
                    "-ar", "16000",
                    "-y",
                    outputAudio
            );

            pb.redirectErrorStream(true);
            Process process = pb.start();

            BufferedReader reader = new BufferedReader(
                    new InputStreamReader(process.getInputStream())
            );

            String line;
            while ((line = reader.readLine()) != null) {
                System.out.println("FFMPEG: " + line);
            }

            int exitCode = process.waitFor();
            System.out.println("FFMPEG EXIT: " + exitCode);

            if (exitCode != 0) return null;

            return outputAudio;

        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    //  STEP 2: Convert audio to text using Python Whisper
    public String convertToText(String audioPath) {
        try {
            ProcessBuilder pb = new ProcessBuilder(
                    "python", "transcribe.py", audioPath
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
                output.append(line).append("\n");
            }

            int exitCode = process.waitFor();
            System.out.println("PYTHON EXIT: " + exitCode);

            if (exitCode != 0) return null;

            return output.toString().trim();

        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }



    //aaj ka code


//    public String convertToHLS(String videoPath, Long videoId) {
//        try {
//            // 👉 SAME BASE PATH (as per WebConfig)
//            String outputDir = "E:/ThinkTube/uploads/videos/" + videoId;
//            new File(outputDir).mkdirs();
//
//            String outputM3U8 = outputDir + "/index.m3u8";
//
//            ProcessBuilder pb = new ProcessBuilder(
//                    "ffmpeg",
//                    "-i", videoPath,
//                    "-codec", "copy",
//                    "-start_number", "0",
//                    "-hls_time", "10",
//                    "-hls_list_size", "0",
//                    "-f", "hls",
//                    outputM3U8
//            );
//
//            pb.redirectErrorStream(true);
//            Process process = pb.start();
//
//            BufferedReader reader = new BufferedReader(
//                    new InputStreamReader(process.getInputStream())
//            );
//
//            while (reader.readLine() != null) {}
//
//            int exitCode = process.waitFor();
//
//            if (exitCode != 0) return null;
//
//            return outputM3U8;
//
//        } catch (Exception e) {
//            e.printStackTrace();
//            return null;
//        }
//    }


    public String convertToHLS(String videoPath, Long videoId) {
        try {
            String outputDir = "E:/ThinkTube/uploads/videos/" + videoId;
            new File(outputDir).mkdirs();

            String outputM3U8 = outputDir + "/index.m3u8";

            ProcessBuilder pb = new ProcessBuilder(
                    "ffmpeg",
                    "-i", videoPath,

                    // 🔥 IMPORTANT CHANGE (encoding fix)
                    "-vf", "scale=1280:720",
                    "-c:v", "libx264",
                    "-c:a", "aac",
                    "-ar", "48000",
                    "-b:a", "128k",
                    "-preset", "fast",
                    "-crf", "23",

                    "-hls_time", "10",
                    "-hls_list_size", "0",
                    "-f", "hls",

                    outputM3U8
            );

            pb.redirectErrorStream(true);
            Process process = pb.start();

            BufferedReader reader = new BufferedReader(
                    new InputStreamReader(process.getInputStream())
            );

            String line;
            while ((line = reader.readLine()) != null) {
                System.out.println("FFMPEG HLS: " + line);
            }

            int exitCode = process.waitFor();

            if (exitCode != 0) {
                System.out.println("HLS Conversion Failed");
                return null;
            }

            System.out.println("HLS Conversion Success");
            return outputM3U8;

        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    @Async
    public void convertToHLSAsync(String videoPath, Long videoId) {

        convertToHLS(videoPath, videoId);

    }

}