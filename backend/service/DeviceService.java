package com.licenta.smarthome.service;

import com.licenta.smarthome.entity.Climate;
import com.licenta.smarthome.entity.DeviceState;
import com.licenta.smarthome.entity.Alert;
import com.licenta.smarthome.entity.UserPreferences;
import com.licenta.smarthome.repository.DeviceStateRepository;
import com.licenta.smarthome.repository.AlertRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class DeviceService {

    @Autowired
    private DeviceStateRepository deviceStateRepository;

    @Autowired
    private AlertRepository alertRepository;

    @Autowired
    private ClimateService climateService;

    @Autowired
    private SoilService soilService;

    @Autowired
    private UserPreferencesService preferencesService;

    private DeviceState getOrCreateState() {
        List<DeviceState> states = deviceStateRepository.findAll();
        if (states.isEmpty()) {
            DeviceState state = new DeviceState();
            return deviceStateRepository.save(state);
        }
        return states.get(0);
    }

    // fanAuto() mutat din Arduino
    @Scheduled(fixedDelay = 5000)
    public void fanAuto() {
        DeviceState state = getOrCreateState();
        if (!state.getFanMode().equals("auto")) return;

        // Ia ultima temperatura din DB
        List<com.licenta.smarthome.entity.Climate> climates = climateService.getAllClimate();
        if (climates.isEmpty()) return;
        double temperature = climates.get(climates.size() - 1).getTemperature();

        double targetTemp = state.getTargetTemp();
        double tempDiff = Math.abs(temperature - targetTemp);

        int fanSpeed;
        if (state.getFanSpeed().equals("auto")) {
            if (tempDiff < 0.5) fanSpeed = 0;
            else if (tempDiff >= 3.0) fanSpeed = 255;
            else if (tempDiff >= 1.5) fanSpeed = 155;
            else fanSpeed = 75;
        } else {
            fanSpeed = state.getFanSpeed().equals("low") ? 75 :
                    state.getFanSpeed().equals("medium") ? 155 : 255;
        }

        String command;
        if (temperature < targetTemp - 0.5) {
            command = "fan/heat/" + state.getFanSpeed() + "/" + targetTemp;
        } else if (temperature > targetTemp + 0.5) {
            command = "fan/cool/" + state.getFanSpeed() + "/" + targetTemp;
        } else {
            command = "fan/off/low/0";
        }

        setPendingCommand(command);
    }

    @Scheduled(fixedDelay = 60000)
    public void checkSleepSchedule() {
        DeviceState state = getOrCreateState();
        Long userId = state.getCurrentUserId();

        if (userId == null) return;

        UserPreferences prefs = preferencesService.getByUserId(userId);
        if (prefs == null || !Boolean.TRUE.equals(prefs.getAutoPreferences())) return;

        LocalDateTime nowDateTime = LocalDateTime.now(ZoneId.of("Europe/Bucharest"));
        String now = nowDateTime.format(DateTimeFormatter.ofPattern("HH:mm"));

        if (now.equals(prefs.getSleepTime())) {
            setPendingCommand("led/off");
            updateFanMode("auto", "auto", prefs.getSleepTemp());
            return;
        }

        if (now.equals(prefs.getWakeTime())) {
            setPendingCommand("led/on/" + prefs.getPreferredR()
                    + "/" + prefs.getPreferredG() + "/" + prefs.getPreferredB());
            updateFanMode("auto", "auto", prefs.getPreferredTemp());
            return;
        }

        if (!isWorkDay(prefs.getWorkDays(), nowDateTime)) return;

        if (now.equals(prefs.getWorkStart())) {
            setPendingCommand("led/off");
            updateFanMode("auto", "auto", prefs.getEcoTemp());
            return;
        }

        if (now.equals(prefs.getWorkEnd())) {
            setPendingCommand("led/on/" + prefs.getPreferredR()
                    + "/" + prefs.getPreferredG() + "/" + prefs.getPreferredB());
            updateFanMode("auto", "auto", prefs.getPreferredTemp());
        }
    }

    private boolean isWorkDay(String workDays, LocalDateTime dateTime) {
        if (workDays == null || workDays.isEmpty()) return false;
        int today = dateTime.getDayOfWeek().getValue();
        for (String day : workDays.split(",")) {
            if (day.trim().equals(String.valueOf(today))) return true;
        }
        return false;
    }

    // Pompa automata mutata din Arduino
    @Scheduled(fixedDelay = 10000)
    public void pumpAuto() {
        DeviceState state = getOrCreateState();
        if (!state.getPumpMode().equals("auto")) return;

        List<com.licenta.smarthome.entity.Soil> soils = soilService.getAll();
        if (soils.isEmpty()) return;
        int moisture = soils.get(soils.size() - 1).getSoilMoisture();

        if (moisture < state.getSoilThreshold()) {
            String command = "pump/on/" + state.getPumpDuration() + "/" + state.getSoilThreshold();
            setPendingCommand(command);
        }
    }

    // Alerte
    @Scheduled(fixedDelay = 60000)
    public void checkAlerts() {
        DeviceState state = getOrCreateState();
        List<Climate> climates = climateService.getAllClimate();
        if (climates.isEmpty()) return;
        double temperature = climates.get(climates.size() - 1).getTemperature();

        if (temperature > 35.0) {
            Alert alert = new Alert();
            alert.setMessage("Temperature too high: " + temperature + "°C");
            alert.setResolved(false);
            alert.setTimestamp(LocalDateTime.now());
            alertRepository.save(alert);
        }
    }

    public void setPendingCommand(String command) {
        DeviceState state = getOrCreateState();
        state.setPendingCommand(command);
        state.setCommandTimestamp(LocalDateTime.now());
        state.setCommandExecuted(false);
        deviceStateRepository.save(state);
    }

    public String getPendingCommand() {
        DeviceState state = getOrCreateState();
        if (!state.isCommandExecuted() && state.getPendingCommand() != null) {
            state.setCommandExecuted(true);
            deviceStateRepository.save(state);
            return state.getPendingCommand();
        }
        return null;
    }

    public DeviceState getState() {
        return getOrCreateState();
    }

    public DeviceState updateFanMode(String mode, String speed, double targetTemp) {
        DeviceState state = getOrCreateState();
        state.setFanMode(mode);
        state.setFanSpeed(speed);
        state.setTargetTemp(targetTemp);
        deviceStateRepository.save(state);
        if (!mode.equals("auto")) {
            setPendingCommand("fan/" + mode + "/" + speed + "/" + targetTemp);
        }
        return state;
    }

    public DeviceState updatePumpMode(String mode, int duration, int threshold) {
        DeviceState state = getOrCreateState();
        state.setPumpMode(mode);
        state.setPumpDuration(duration);
        state.setSoilThreshold(threshold);
        deviceStateRepository.save(state);
        if (mode.equals("on")) {
            setPendingCommand("pump/on/" + duration + "/" + threshold);
        } else if (mode.equals("off")) {
            setPendingCommand("pump/off/" + duration + "/" + threshold);
        }
        return state;
    }

    public DeviceState updateMotionMode(String mode) {
        DeviceState state = getOrCreateState();
        state.setAway(mode.equals("away"));
        deviceStateRepository.save(state);
        setPendingCommand("motion/" + mode);
        return state;
    }

    public void setCurrentUser(Long userId) {
        DeviceState state = getOrCreateState();
        state.setCurrentUserId(userId);
        deviceStateRepository.save(state);
    }

    public Long getCurrentUserId() {
        return getOrCreateState().getCurrentUserId();
    }
}