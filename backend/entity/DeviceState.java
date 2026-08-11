package com.licenta.smarthome.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import java.time.LocalDateTime;

@Entity
public class DeviceState {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String fanMode = "off";
    private String fanSpeed = "low";
    private double targetTemp = 22.0;

    private String pumpMode = "off";
    private int pumpDuration = 5000;
    private int soilThreshold = 40;

    private boolean isAway = false;

    private String pendingCommand;
    private LocalDateTime commandTimestamp;
    private boolean commandExecuted = true;

    private Long currentUserId;

    public Long getId() { return id; }
    public String getFanMode() { return fanMode; }
    public void setFanMode(String fanMode) { this.fanMode = fanMode; }
    public String getFanSpeed() { return fanSpeed; }
    public void setFanSpeed(String fanSpeed) { this.fanSpeed = fanSpeed; }
    public double getTargetTemp() { return targetTemp; }
    public void setTargetTemp(double targetTemp) { this.targetTemp = targetTemp; }
    public String getPumpMode() { return pumpMode; }
    public void setPumpMode(String pumpMode) { this.pumpMode = pumpMode; }
    public int getPumpDuration() { return pumpDuration; }
    public void setPumpDuration(int pumpDuration) { this.pumpDuration = pumpDuration; }
    public int getSoilThreshold() { return soilThreshold; }
    public void setSoilThreshold(int soilThreshold) { this.soilThreshold = soilThreshold; }
    public boolean isAway() { return isAway; }
    public void setAway(boolean away) { isAway = away; }
    public String getPendingCommand() { return pendingCommand; }
    public void setPendingCommand(String pendingCommand) { this.pendingCommand = pendingCommand; }
    public LocalDateTime getCommandTimestamp() { return commandTimestamp; }
    public void setCommandTimestamp(LocalDateTime commandTimestamp) { this.commandTimestamp = commandTimestamp; }
    public boolean isCommandExecuted() { return commandExecuted; }
    public void setCommandExecuted(boolean commandExecuted) { this.commandExecuted = commandExecuted; }

    public Long getCurrentUserId() {
        return currentUserId;
    }

    public void setCurrentUserId(Long currentUserId) {
        this.currentUserId = currentUserId;
    }
}