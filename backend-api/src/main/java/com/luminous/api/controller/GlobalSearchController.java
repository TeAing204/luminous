package com.luminous.api.controller;

import com.luminous.api.payload.response.GlobalSearchResponse;
import com.luminous.api.service.interfaces.GlobalSearchService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/search")
@RequiredArgsConstructor
public class GlobalSearchController {

    private final GlobalSearchService globalSearchService;

    @GetMapping("/admin")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'STAFF')")
    public ResponseEntity<GlobalSearchResponse> searchAdmin(
            @RequestParam String q,
            @RequestParam(defaultValue = "5") int limit) {
        if (q == null || q.trim().isEmpty()) {
            return ResponseEntity.ok(new GlobalSearchResponse());
        }
        GlobalSearchResponse response = globalSearchService.searchAdmin(q.trim(), limit);
        return ResponseEntity.ok(response);
    }
}
