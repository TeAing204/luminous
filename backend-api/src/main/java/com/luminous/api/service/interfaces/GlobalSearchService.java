package com.luminous.api.service.interfaces;

import com.luminous.api.payload.response.GlobalSearchResponse;

public interface GlobalSearchService {
    GlobalSearchResponse searchAdmin(String query, int limitPerCategory);
}
