package com.licenta.smarthome.controller;

import com.licenta.smarthome.entity.UserPreferences;
import com.licenta.smarthome.service.UserPreferencesService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/preferences")
@CrossOrigin
public class UserPreferencesController {

    @Autowired
    private UserPreferencesService preferencesService;

    @GetMapping("/{userId}")
    public ResponseEntity<UserPreferences> getPreferences(@PathVariable Long userId) {
        UserPreferences prefs = preferencesService.getByUserId(userId);
        if (prefs == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(prefs);
    }

    @PostMapping("/{userId}")
    public ResponseEntity<UserPreferences> updatePreferences(
            @PathVariable Long userId,
            @RequestParam(required = false) Boolean autoPreferences,
            @RequestParam(required = false) Integer preferredR,
            @RequestParam(required = false) Integer preferredG,
            @RequestParam(required = false) Integer preferredB,
            @RequestParam(required = false) Double preferredTemp,
            @RequestParam(required = false) Double sleepTemp,
            @RequestParam(required = false) Double ecoTemp,
            @RequestParam(required = false) String wakeTime,
            @RequestParam(required = false) String sleepTime,
            @RequestParam(required = false) String workDays,
            @RequestParam(required = false) String workStart,
            @RequestParam(required = false) String workEnd) {

        UserPreferences prefs = preferencesService.updatePreferences(
                userId, autoPreferences, preferredR, preferredG, preferredB,
                preferredTemp, sleepTemp, ecoTemp, wakeTime, sleepTime,
                workDays, workStart, workEnd);

        if (prefs == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(prefs);
    }
}