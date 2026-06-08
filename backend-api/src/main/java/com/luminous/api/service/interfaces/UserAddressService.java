package com.luminous.api.service.interfaces;

import com.luminous.api.exception.APIException;
import com.luminous.api.model.User;
import com.luminous.api.model.UserAddress;
import com.luminous.api.payload.request.UserAddressRequest;
import com.luminous.api.payload.response.UserAddressDTO;
import com.luminous.api.repository.UserAddressRepository;
import com.luminous.api.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

public interface UserAddressService {
    public List<UserAddressDTO> getUserAddresses(Long userId);
    public UserAddressDTO createAddress(Long userId, UserAddressRequest request);
    public UserAddressDTO updateAddress(Long userId, Long addressId, UserAddressRequest request);
    public void deleteAddress(Long userId, Long addressId);
    public void setDefaultAddress(Long userId, Long addressId);
}
