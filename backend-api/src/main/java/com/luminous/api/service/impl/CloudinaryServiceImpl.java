package com.luminous.api.service.impl;

import com.luminous.api.service.interfaces.*;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@Service
public class CloudinaryServiceImpl implements CloudinaryService {

    @Autowired
    private Cloudinary cloudinary;

    /**
     * Upload ảnh lên Cloudinary
     * @param file File ảnh từ client
     * @param folder Thư mục trên Cloudinary (VD: "products", "brands", "categories")
     * @return URL ảnh đã upload
     */
    public String uploadImage(MultipartFile file, String folder) throws IOException {
        Map uploadResult = cloudinary.uploader().upload(file.getBytes(), ObjectUtils.asMap(
                "folder", "luminous/" + folder,
                "resource_type", "image",
                "transformation", "q_auto,f_auto"
        ));
        return (String) uploadResult.get("secure_url");
    }

    /**
     * Xóa ảnh trên Cloudinary
     * @param imageUrl URL ảnh cần xóa
     */
    public void deleteImage(String imageUrl) {
        try {
            // Trích xuất public_id từ URL
            // VD: https://res.cloudinary.com/xxx/image/upload/v123/luminous/products/abc.jpg
            // → public_id = luminous/products/abc
            String publicId = extractPublicId(imageUrl);
            if (publicId != null) {
                cloudinary.uploader().destroy(publicId, ObjectUtils.emptyMap());
            }
        } catch (Exception e) {
            // Log lỗi nhưng không throw để không ảnh hưởng flow chính
            System.err.println("Lỗi khi xóa ảnh trên Cloudinary: " + e.getMessage());
        }
    }

    private String extractPublicId(String url) {
        try {
            // URL pattern: .../upload/v123456/luminous/folder/filename.ext
            String[] parts = url.split("/upload/");
            if (parts.length < 2) return null;
            String afterUpload = parts[1];
            // Bỏ version (v123456/)
            if (afterUpload.startsWith("v")) {
                afterUpload = afterUpload.substring(afterUpload.indexOf("/") + 1);
            }
            // Bỏ extension
            int lastDot = afterUpload.lastIndexOf(".");
            if (lastDot > 0) {
                afterUpload = afterUpload.substring(0, lastDot);
            }
            return afterUpload;
        } catch (Exception e) {
            return null;
        }
    }
}

