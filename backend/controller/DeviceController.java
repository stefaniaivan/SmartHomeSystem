package com.licenta.smarthome.controller;

import com.licenta.smarthome.entity.DeviceState;
import com.licenta.smarthome.service.DeviceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/device")
@CrossOrigin
public class DeviceController {

    @Autowired
    private DeviceService deviceService;

    @PostMapping("/fan")
    public DeviceState setFanMode(
            @RequestParam String mode,
            @RequestParam(defaultValue = "low") String speed,
            @RequestParam(defaultValue = "22.0") double targetTemp) {
        return deviceService.updateFanMode(mode, speed, targetTemp);
    }

    @PostMapping("/pump")
    public DeviceState setPumpMode(
            @RequestParam String mode,
            @RequestParam(defaultValue = "5000") int duration,
            @RequestParam(defaultValue = "40") int threshold) {
        return deviceService.updatePumpMode(mode, duration, threshold);
    }

    @PostMapping("/motion")
    public DeviceState setMotionMode(@RequestParam String mode) {
        return deviceService.updateMotionMode(mode);
    }

    @PostMapping("/led")
    public ResponseEntity<String> setLed(
            @RequestParam String mode,
            @RequestParam(defaultValue = "255") int r,
            @RequestParam(defaultValue = "255") int g,
            @RequestParam(defaultValue = "255") int b) {
        String command = mode.equals("on") ?
                "led/on/" + r + "/" + g + "/" + b :
                "led/off";
        deviceService.setPendingCommand(command);
        return ResponseEntity.ok("Command sent");
    }

    @GetMapping("/commands/pending")
    public ResponseEntity<String> getPendingCommand() {
        String command = deviceService.getPendingCommand();
        if (command != null) {
            return ResponseEntity.ok(command);
        }
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/state")
    public DeviceState getState() {
        return deviceService.getState();
    }

    @PostMapping("/enroll")
    public ResponseEntity<String> startEnrollment(@RequestParam int fpId) {
        deviceService.setPendingCommand("enroll/" + fpId);
        return ResponseEntity.ok("Enrollment started for ID: " + fpId);
    }
}
