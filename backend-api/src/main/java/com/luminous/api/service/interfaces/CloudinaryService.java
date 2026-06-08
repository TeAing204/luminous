package com.luminous.api.service.interfaces;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

public interface CloudinaryService {
    public String uploadImage(MultipartFile file, String folder) throws IOException;
    public void deleteImage(String imageUrl);
}
