package com.licenta.smarthome.service;

import com.licenta.smarthome.entity.User;
import com.licenta.smarthome.entity.UserPreferences;
import com.licenta.smarthome.repository.UserPreferencesRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class UserPreferencesService {

    @Autowired
    private UserPreferencesRepository preferencesRepository;

    public UserPreferences getByUser(User user) {
        return preferencesRepository.findByUser(user);
    }

    public UserPreferences getByUserId(Long userId) {
        return preferencesRepository.findByUserId(userId);
    }

    public UserPreferences savePreferences(UserPreferences preferences) {
        return preferencesRepository.save(preferences);
    }

    public UserPreferences createDefaultPreferences(User user) {
        UserPreferences prefs = new UserPreferences();
        prefs.setUser(user);
        return preferencesRepository.save(prefs);
    }

    public UserPreferences updatePreferences(Long userId, Boolean autoPreferences,
                                             Integer preferredR, Integer preferredG, Integer preferredB,
                                             Double preferredTemp, Double sleepTemp, Double ecoTemp,
                                             String wakeTime, String sleepTime,
                                             String workDays, String workStart, String workEnd) {

        UserPreferences prefs = preferencesRepository.findByUserId(userId);
        if (prefs == null) {
            return null;
        }

        if (autoPreferences != null) prefs.setAutoPreferences(autoPreferences);
        if (preferredR != null) prefs.setPreferredR(preferredR);
        if (preferredG != null) prefs.setPreferredG(preferredG);
        if (preferredB != null) prefs.setPreferredB(preferredB);
        if (preferredTemp != null) prefs.setPreferredTemp(preferredTemp);
        if (sleepTemp != null) prefs.setSleepTemp(sleepTemp);
        if (ecoTemp != null) prefs.setEcoTemp(ecoTemp);
        if (wakeTime != null) prefs.setWakeTime(wakeTime);
        if (sleepTime != null) prefs.setSleepTime(sleepTime);
        if (workDays != null) prefs.setWorkDays(workDays);
        if (workStart != null) prefs.setWorkStart(workStart);
        if (workEnd != null) prefs.setWorkEnd(workEnd);

        return preferencesRepository.save(prefs);
    }
}