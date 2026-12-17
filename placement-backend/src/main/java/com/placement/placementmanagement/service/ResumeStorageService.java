
package com.placement.placementmanagement.service;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Service
public class ResumeStorageService {

    private final Path storageLocation =
            Paths.get("uploads", "resumes").toAbsolutePath().normalize();

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024;

    public ResumeStorageService() {
        try {
            Files.createDirectories(storageLocation);
        } catch (IOException e) {
            throw new RuntimeException(
                    "Could not create resume storage directory", e
            );
        }
    }

    // Upload and store PDF
    public String storeResume(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new RuntimeException("Please select a PDF resume.");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new RuntimeException(
                    "Resume size must not exceed 5 MB."
            );
        }

        String originalFilename = file.getOriginalFilename();

        if (originalFilename == null ||
                !originalFilename.toLowerCase().endsWith(".pdf")) {
            throw new RuntimeException("Only PDF files are allowed.");
        }

        try {
            byte[] fileBytes = file.getBytes();

            // Verify actual PDF file signature
            if (fileBytes.length < 5 ||
                    !new String(fileBytes, 0, 5)
                            .equals("%PDF-")) {
                throw new RuntimeException(
                        "Invalid PDF file. Please upload a valid PDF."
                );
            }

            // Generate unique filename
            String fileName = UUID.randomUUID() + ".pdf";

            Path destination = storageLocation.resolve(fileName)
                    .normalize();

            if (!destination.startsWith(storageLocation)) {
                throw new RuntimeException("Invalid file path.");
            }

            Files.write(destination, fileBytes);

            return fileName;

        } catch (IOException e) {
            throw new RuntimeException(
                    "Unable to store resume.", e
            );
        }
    }

    // Retrieve stored PDF
    public Path getResumePath(String fileName) {

        if (fileName == null ||
                !fileName.matches("[a-fA-F0-9-]+\\.pdf")) {
            throw new RuntimeException("Invalid resume filename.");
        }

        Path filePath = storageLocation.resolve(fileName).normalize();

        if (!filePath.startsWith(storageLocation) ||
                !Files.exists(filePath)) {
            throw new RuntimeException("Resume not found.");
        }

        return filePath;
    }
}

