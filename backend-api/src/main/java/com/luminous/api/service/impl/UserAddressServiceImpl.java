package com.luminous.api.service.impl;

import com.luminous.api.service.interfaces.*;

import com.luminous.api.exception.APIException;
import com.luminous.api.model.User;
import com.luminous.api.model.UserAddress;
import com.luminous.api.payload.request.UserAddressRequest;
import com.luminous.api.payload.response.UserAddressDTO;
import com.luminous.api.repository.UserAddressRepository;
import com.luminous.api.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserAddressServiceImpl implements UserAddressService {

    @Autowired
    private UserAddressRepository addressRepository;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private ModelMapper modelMapper;

    public List<UserAddressDTO> getUserAddresses(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new APIException("Không tìm thấy người dùng"));
        
        return addressRepository.findByUser(user).stream()
                .map(addr -> modelMapper.map(addr, UserAddressDTO.class))
                .collect(Collectors.toList());
    }

    @Transactional
    public UserAddressDTO createAddress(Long userId, UserAddressRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new APIException("Không tìm thấy người dùng"));

        // Nếu là địa chỉ đầu tiên hoặc được set làm default, bỏ default các địa chỉ cũ
        boolean isFirst = addressRepository.findByUser(user).isEmpty();
        boolean isDefault = request.getIsDefault() != null ? request.getIsDefault() : isFirst;

        if (isDefault) {
            clearDefaultAddresses(user);
        }

        UserAddress address = modelMapper.map(request, UserAddress.class);
        address.setUser(user);
        address.setIsDefault(isDefault);
        
        address = addressRepository.save(address);
        return modelMapper.map(address, UserAddressDTO.class);
    }

    @Transactional
    public UserAddressDTO updateAddress(Long userId, Long addressId, UserAddressRequest request) {
        UserAddress address = addressRepository.findById(addressId)
                .orElseThrow(() -> new APIException("Không tìm thấy địa chỉ"));
                
        if (!address.getUser().getUserId().equals(userId)) {
            throw new APIException("Bạn không có quyền cập nhật địa chỉ này");
        }

        boolean setAsDefault = request.getIsDefault() != null ? request.getIsDefault() : address.getIsDefault();
        if (setAsDefault && !address.getIsDefault()) {
            clearDefaultAddresses(address.getUser());
        }

        address.setFullName(request.getFullName());
        address.setPhone(request.getPhone());
        address.setAddressLine(request.getAddressLine());
        address.setWard(request.getWard());
        address.setDistrict(request.getDistrict());
        address.setCity(request.getCity());
        address.setIsDefault(setAsDefault);

        address = addressRepository.save(address);
        return modelMapper.map(address, UserAddressDTO.class);
    }

    @Transactional
    public void deleteAddress(Long userId, Long addressId) {
        UserAddress address = addressRepository.findById(addressId)
                .orElseThrow(() -> new APIException("Không tìm thấy địa chỉ"));
                
        if (!address.getUser().getUserId().equals(userId)) {
            throw new APIException("Bạn không có quyền xoá địa chỉ này");
        }
        
        addressRepository.delete(address);
    }

    @Transactional
    public void setDefaultAddress(Long userId, Long addressId) {
        UserAddress address = addressRepository.findById(addressId)
                .orElseThrow(() -> new APIException("Không tìm thấy địa chỉ"));
                
        if (!address.getUser().getUserId().equals(userId)) {
            throw new APIException("Bạn không có quyền thao tác trên địa chỉ này");
        }

        clearDefaultAddresses(address.getUser());
        address.setIsDefault(true);
        addressRepository.save(address);
    }

    private void clearDefaultAddresses(User user) {
        List<UserAddress> defaults = addressRepository.findByUserAndIsDefaultTrue(user);
        for (UserAddress addr : defaults) {
            addr.setIsDefault(false);
            addressRepository.save(addr);
        }
    }
}

