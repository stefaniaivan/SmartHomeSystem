package com.licenta.smarthome.repository;

import com.licenta.smarthome.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
    User findByFpId(int fpId);
    User findByUsername(String username);
}
