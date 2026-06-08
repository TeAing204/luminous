package com.luminous.api.controller;

import com.luminous.api.service.interfaces.CloudinaryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/upload")
public class ImageUploadController {

    @Autowired
    private CloudinaryService cloudinaryService;

    /**
     * Upload 1 ảnh
     */
    @PostMapping
    public ResponseEntity<?> uploadImage(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "folder", defaultValue = "products") String folder) {
        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "File không được trống!"));
            }
            String url = cloudinaryService.uploadImage(file, folder);
            return ResponseEntity.ok(Map.of("url", url));
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body(Map.of("message", "Upload thất bại: " + e.getMessage()));
        }
    }

    /**
     * Upload nhiều ảnh cùng lúc
     */
    @PostMapping("/multiple")
    public ResponseEntity<?> uploadMultipleImages(
            @RequestParam("files") MultipartFile[] files,
            @RequestParam(value = "folder", defaultValue = "products") String folder) {
        try {
            List<String> urls = new ArrayList<>();
            for (MultipartFile file : files) {
                if (!file.isEmpty()) {
                    urls.add(cloudinaryService.uploadImage(file, folder));
                }
            }
            return ResponseEntity.ok(Map.of("urls", urls));
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body(Map.of("message", "Upload thất bại: " + e.getMessage()));
        }
    }

    /**
     * Xóa ảnh theo URL
     */
    @DeleteMapping
    public ResponseEntity<?> deleteImage(@RequestParam("url") String imageUrl) {
        cloudinaryService.deleteImage(imageUrl);
        return ResponseEntity.ok(Map.of("message", "Đã xóa ảnh thành công"));
    }
}
