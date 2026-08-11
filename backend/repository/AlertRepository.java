package com.licenta.smarthome.repository;
import com.licenta.smarthome.entity.Alert;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AlertRepository extends JpaRepository<Alert, Long> {
}
