package com.licenta.smarthome.repository;

import com.licenta.smarthome.entity.Climate;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClimateRepository extends JpaRepository<Climate, Long> {
}
