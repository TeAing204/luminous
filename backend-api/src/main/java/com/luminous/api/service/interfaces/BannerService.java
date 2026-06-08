package com.luminous.api.service.interfaces;

import com.luminous.api.payload.BannerDTO;
import com.luminous.api.payload.request.BannerRequest;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface BannerService {
    List<BannerDTO> getAllBanners();
    List<BannerDTO> getActiveBanners();
    BannerDTO createBanner(BannerRequest request);
    BannerDTO updateBanner(Long id, BannerRequest request);
    void deleteBanner(Long id);
    BannerDTO toggleActive(Long id);
}
