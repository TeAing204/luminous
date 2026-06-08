package com.luminous.api.service.interfaces;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import com.luminous.api.exception.APIException;
import com.luminous.api.model.RefreshToken;
import com.luminous.api.repository.RefreshTokenRepository;
import com.luminous.api.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

public interface RefreshTokenService {
    public Optional<RefreshToken> findByToken(String token);
    public RefreshToken createRefreshToken(Long userId);
    public RefreshToken verifyExpiration(RefreshToken token);
    public int deleteByUserId(Long userId);
}
