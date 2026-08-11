package com.licenta.smarthome.controller;

import com.licenta.smarthome.entity.Alert;
import com.licenta.smarthome.service.AlertService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/alert")
@CrossOrigin
public class AlertController {
    @Autowired
    private AlertService alertService;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    public AlertController(AlertService alertService) {
        this.alertService = alertService;
    }

    @PostMapping("/saveAlert")
    public Alert createAlert(@RequestParam String message) {
        Alert alert = new Alert();
        alert.setMessage(message);
        alert.setResolved(false);
        alert.setTimestamp(LocalDateTime.now());
        messagingTemplate.convertAndSend("/topic/alerts", alert);
        return alertService.saveAlert(alert);
    }

    @GetMapping("/getAll")
    public List<Alert> getAllAlerts() {
        return alertService.getAllAlerts();
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<Void> deleteAlert(@PathVariable Long id) {
        alertService.deleteAlert(id);
        return ResponseEntity.noContent().build();
    }
}
