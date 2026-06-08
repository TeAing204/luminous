package com.luminous.api.service.interfaces;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.luminous.api.model.StoreSetting;
import com.luminous.api.payload.StoreSettingDTO;
import com.luminous.api.repository.StoreSettingRepository;

public interface StoreSettingService {
    public StoreSettingDTO getStoreSetting();
    public StoreSettingDTO updateStoreSetting(StoreSettingDTO dto);
}
