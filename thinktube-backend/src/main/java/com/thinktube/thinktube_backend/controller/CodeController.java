package com.thinktube.thinktube_backend.controller;

import org.springframework.web.bind.annotation.*;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.Map;

@RestController
@RequestMapping("/api/code")
public class CodeController {

    @PostMapping("/run")
    public String runCode(@RequestBody Map<String, String> request) {

        try {

            String language = request.get("language");
            String code = request.get("code");

            File tempFile;

            ProcessBuilder processBuilder;

            switch (language) {

                // ================= PYTHON =================

                case "python":

                    tempFile = File.createTempFile("Main", ".py");

                    try (FileWriter writer = new FileWriter(tempFile)) {
                        writer.write(code);
                    }

                    processBuilder =
                            new ProcessBuilder(
                                    "python",
                                    tempFile.getAbsolutePath()
                            );

                    break;

                // ================= JAVASCRIPT =================

                case "javascript":

                    tempFile = File.createTempFile("Main", ".js");

                    try (FileWriter writer = new FileWriter(tempFile)) {
                        writer.write(code);
                    }

                    processBuilder =
                            new ProcessBuilder(
                                    "node",
                                    tempFile.getAbsolutePath()
                            );

                    break;

                // ================= JAVA =================

                case "java":

                    File javaDir =
                            new File(System.getProperty("java.io.tmpdir"));

                    tempFile = new File(javaDir, "Main.java");

                    try (FileWriter writer = new FileWriter(tempFile)) {
                        writer.write(code);
                    }

                    Process compileJava =
                            new ProcessBuilder(
                                    "javac",
                                    tempFile.getAbsolutePath()
                            )
                                    .redirectErrorStream(true)
                                    .start();

                    BufferedReader javaErrorReader =
                            new BufferedReader(
                                    new InputStreamReader(
                                            compileJava.getInputStream(),
                                            StandardCharsets.UTF_8
                                    )
                            );

                    StringBuilder javaError = new StringBuilder();

                    String javaLine;

                    while ((javaLine = javaErrorReader.readLine()) != null) {
                        javaError.append(javaLine).append("\n");
                    }

                    int javaResult = compileJava.waitFor();

                    if (javaResult != 0) {
                        return javaError.toString();
                    }

                    processBuilder =
                            new ProcessBuilder(
                                    "java",
                                    "-cp",
                                    javaDir.getAbsolutePath(),
                                    "Main"
                            );

                    break;

                // ================= C =================

                case "c":

                    tempFile = File.createTempFile("main", ".c");

                    try (FileWriter writer = new FileWriter(tempFile)) {
                        writer.write(code);
                    }

                    String cExe =
                            tempFile.getAbsolutePath().replace(".c", ".exe");

                    Process compileC =
                            new ProcessBuilder(
                                    "gcc",
                                    tempFile.getAbsolutePath(),
                                    "-o",
                                    cExe
                            )
                                    .redirectErrorStream(true)
                                    .start();

                    BufferedReader cErrorReader =
                            new BufferedReader(
                                    new InputStreamReader(
                                            compileC.getInputStream(),
                                            StandardCharsets.UTF_8
                                    )
                            );

                    StringBuilder cError = new StringBuilder();

                    String cLine;

                    while ((cLine = cErrorReader.readLine()) != null) {
                        cError.append(cLine).append("\n");
                    }

                    int cResult = compileC.waitFor();

                    if (cResult != 0) {
                        return cError.toString();
                    }

                    processBuilder =
                            new ProcessBuilder(cExe);

                    break;

                // ================= CPP =================

                case "cpp":

                    tempFile = File.createTempFile("main", ".cpp");

                    try (FileWriter writer = new FileWriter(tempFile)) {
                        writer.write(code);
                    }

                    String cppExe =
                            tempFile.getAbsolutePath().replace(".cpp", ".exe");

                    Process compileCpp =
                            new ProcessBuilder(
                                    "g++",
                                    tempFile.getAbsolutePath(),
                                    "-o",
                                    cppExe
                            )
                                    .redirectErrorStream(true)
                                    .start();

                    BufferedReader cppErrorReader =
                            new BufferedReader(
                                    new InputStreamReader(
                                            compileCpp.getInputStream(),
                                            StandardCharsets.UTF_8
                                    )
                            );

                    StringBuilder cppError = new StringBuilder();

                    String cppLine;

                    while ((cppLine = cppErrorReader.readLine()) != null) {
                        cppError.append(cppLine).append("\n");
                    }

                    int cppResult = compileCpp.waitFor();

                    if (cppResult != 0) {
                        return cppError.toString();
                    }

                    processBuilder =
                            new ProcessBuilder(cppExe);

                    break;

                default:
                    return "Unsupported Language";
            }

            processBuilder.redirectErrorStream(true);

            Process process = processBuilder.start();

            BufferedReader reader =
                    new BufferedReader(
                            new InputStreamReader(
                                    process.getInputStream(),
                                    StandardCharsets.UTF_8
                            )
                    );

            StringBuilder output = new StringBuilder();

            String line;

            while ((line = reader.readLine()) != null) {
                output.append(line).append("\n");
            }

            process.waitFor();

            if (output.length() == 0) {
                return "No Output";
            }

            return output.toString();

        } catch (Exception e) {

            return e.getMessage();
        }
    }
}