package com.luminous.api.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.luminous.api.payload.StoreSettingDTO;
import com.luminous.api.service.interfaces.StoreSettingService;

@RestController
@RequestMapping("/api/settings")
public class StoreSettingController {

    @Autowired
    private StoreSettingService storeSettingService;

    @GetMapping
    public ResponseEntity<StoreSettingDTO> getStoreSetting() {
        return ResponseEntity.ok(storeSettingService.getStoreSetting());
    }

    @PutMapping
    @PreAuthorize("hasAuthority('SETTINGS_UPDATE') or hasRole('ADMIN')")
    public ResponseEntity<StoreSettingDTO> updateStoreSetting(@RequestBody StoreSettingDTO dto) {
        return ResponseEntity.ok(storeSettingService.updateStoreSetting(dto));
    }
}
