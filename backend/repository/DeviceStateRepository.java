package com.licenta.smarthome.repository;

import com.licenta.smarthome.entity.DeviceState;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DeviceStateRepository extends JpaRepository<DeviceState, Long> {
}
