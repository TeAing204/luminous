package com.luminous.api.service.impl;

import com.luminous.api.service.interfaces.*;

import com.luminous.api.exception.ResourceNotFoundException;
import com.luminous.api.model.Banner;
import com.luminous.api.payload.BannerDTO;
import com.luminous.api.payload.request.BannerRequest;
import com.luminous.api.repository.BannerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class BannerServiceImpl implements BannerService {

    @Autowired
    private BannerRepository bannerRepository;

    @Override
    public List<BannerDTO> getAllBanners() {
        return bannerRepository.findAllByOrderByDisplayOrderAsc().stream()
                .map(BannerDTO::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    public List<BannerDTO> getActiveBanners() {
        return bannerRepository.findByIsActiveTrueOrderByDisplayOrderAsc().stream()
                .map(BannerDTO::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public BannerDTO createBanner(BannerRequest request) {
        Banner banner = Banner.builder()
                .title(request.getTitle())
                .imageUrl(request.getImageUrl())
                .linkUrl(request.getLinkUrl())
                .displayOrder(request.getDisplayOrder())
                .isActive(request.isActive())
                .build();
                
        banner = bannerRepository.save(banner);
        return BannerDTO.fromEntity(banner);
    }

    @Override
    @Transactional
    public BannerDTO updateBanner(Long id, BannerRequest request) {
        Banner banner = bannerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Banner", "id", id));
                
        banner.setTitle(request.getTitle());
        banner.setImageUrl(request.getImageUrl());
        banner.setLinkUrl(request.getLinkUrl());
        banner.setDisplayOrder(request.getDisplayOrder());
        banner.setActive(request.isActive());
        
        banner = bannerRepository.save(banner);
        return BannerDTO.fromEntity(banner);
    }

    @Override
    @Transactional
    public void deleteBanner(Long id) {
        Banner banner = bannerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Banner", "id", id));
        bannerRepository.delete(banner);
    }

    @Override
    @Transactional
    public BannerDTO toggleActive(Long id) {
        Banner banner = bannerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Banner", "id", id));
                
        banner.setActive(!banner.isActive());
        banner = bannerRepository.save(banner);
        return BannerDTO.fromEntity(banner);
    }
}
