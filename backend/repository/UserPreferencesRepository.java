package com.licenta.smarthome.repository;

import com.licenta.smarthome.entity.User;
import com.licenta.smarthome.entity.UserPreferences;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserPreferencesRepository extends JpaRepository<UserPreferences, Long> {
    UserPreferences findByUser(User user);
    UserPreferences findByUserId(Long userId);
}