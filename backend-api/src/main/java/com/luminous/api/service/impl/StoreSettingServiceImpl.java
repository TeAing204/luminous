package com.luminous.api.service.impl;

import com.luminous.api.service.interfaces.*;

import com.luminous.api.model.StoreSetting;
import com.luminous.api.payload.StoreSettingDTO;
import com.luminous.api.repository.StoreSettingRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StoreSettingServiceImpl implements StoreSettingService {

    @Autowired
    private StoreSettingRepository settingRepository;

    public StoreSettingDTO getStoreSetting() {
        // Since there's only one row, fetch the first one or create a default one
        StoreSetting setting = settingRepository.findById(1L).orElseGet(this::createDefaultSettings);
        return mapToDTO(setting);
    }

    @Transactional
    public StoreSettingDTO updateStoreSetting(StoreSettingDTO dto) {
        StoreSetting setting = settingRepository.findById(1L).orElseGet(this::createDefaultSettings);

        setting.setStoreName(dto.getStoreName());
        setting.setPrimaryColor(dto.getPrimaryColor());
        setting.setSecondaryColor(dto.getSecondaryColor());
        setting.setAccentColor(dto.getAccentColor());
        setting.setStoreLogoUrl(dto.getStoreLogoUrl());
        setting.setFaviconUrl(dto.getFaviconUrl());
        setting.setHeadlineFont(dto.getHeadlineFont());
        setting.setBodyFont(dto.getBodyFont());
        setting.setFeaturedProductIds(dto.getFeaturedProductIds());
        setting.setFeaturedCategoryIds(dto.getFeaturedCategoryIds());

        StoreSetting updated = settingRepository.save(setting);
        return mapToDTO(updated);
    }

    private StoreSetting createDefaultSettings() {
        StoreSetting defaultSetting = StoreSetting.builder()
                .id(1L)
                .storeName("Luminous Store")
                .primaryColor("#ff87bc")
                .secondaryColor("#ad89ff")
                .accentColor("#fd81a7")
                .storeLogoUrl("")
                .faviconUrl("")
                .headlineFont("Inter")
                .bodyFont("Inter")
                .featuredProductIds("")
                .featuredCategoryIds("")
                .build();
        return settingRepository.save(defaultSetting);
    }

    private StoreSettingDTO mapToDTO(StoreSetting setting) {
        return StoreSettingDTO.builder()
                .storeName(setting.getStoreName())
                .primaryColor(setting.getPrimaryColor())
                .secondaryColor(setting.getSecondaryColor())
                .accentColor(setting.getAccentColor())
                .storeLogoUrl(setting.getStoreLogoUrl())
                .faviconUrl(setting.getFaviconUrl())
                .headlineFont(setting.getHeadlineFont())
                .bodyFont(setting.getBodyFont())
                .featuredProductIds(setting.getFeaturedProductIds())
                .featuredCategoryIds(setting.getFeaturedCategoryIds())
                .build();
    }
}
