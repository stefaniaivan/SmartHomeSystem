package com.licenta.smarthome.controller;

import com.licenta.smarthome.entity.User;
import com.licenta.smarthome.entity.UserPreferences;
import com.licenta.smarthome.service.DeviceService;
import com.licenta.smarthome.service.UserPreferencesService;
import com.licenta.smarthome.service.UserService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

@RestController
@RequestMapping("/user/auth")
@CrossOrigin
public class UserController {
    private static final Logger logger = LoggerFactory.getLogger(UserController.class);
    private final CopyOnWriteArrayList<SseEmitter> emitters = new CopyOnWriteArrayList<>();

    @Autowired
    private UserService userService;

    @Autowired
    private UserPreferencesService preferencesService;

    @Autowired
    private DeviceService deviceService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/fp/{fpId}")
    public ResponseEntity<User> authenticate(@PathVariable int fpId) {
        logger.info("Processing fingerprint ID: {}", fpId);
        User user = userService.authByFingerprint(fpId);
        String sseData = user != null
                ? "{\"fpId\":" + fpId + ",\"user\":" + toJson(user) + "}"
                : "{\"fpId\":" + fpId + ",\"user\":null}";

        for (SseEmitter emitter : emitters) {
            try {
                emitter.send(sseData, MediaType.APPLICATION_JSON);
                logger.debug("Sent SSE data for fpId: {}", fpId);
            } catch (Exception e) {
                emitters.remove(emitter);
                logger.warn("Removed emitter due to error: {}", e.getMessage());
            }
        }

        if (user != null) {
            logger.info("User authenticated: {}", user.getFirstName());
            deviceService.setCurrentUser(user.getId());
            UserPreferences prefs = preferencesService.getByUserId(user.getId());
            if (prefs != null && Boolean.TRUE.equals(prefs.getAutoPreferences())) {
                deviceService.updateFanMode("auto", "auto", prefs.getPreferredTemp());
                deviceService.setPendingCommand("led/on/" + prefs.getPreferredR()
                        + "/" + prefs.getPreferredG() + "/" + prefs.getPreferredB());
                logger.info("Applied preferences for user: {}", user.getFirstName());
            }
            return ResponseEntity.ok(user);
        }
        logger.warn("Authentication failed for fpId: {}", fpId);
        return ResponseEntity.status(401).build();
    }

    @GetMapping("/sse")
    public SseEmitter streamSse() {
        SseEmitter emitter = new SseEmitter(Long.MAX_VALUE);
        emitters.add(emitter);
        logger.info("New SSE client connected. Total clients: {}", emitters.size());
        emitter.onCompletion(() -> {
            emitters.remove(emitter);
            logger.info("SSE client disconnected. Total clients: {}", emitters.size());
        });
        emitter.onTimeout(() -> {
            emitters.remove(emitter);
            logger.warn("SSE client timed out. Total clients: {}", emitters.size());
        });
        emitter.onError((e) -> {
            emitters.remove(emitter);
            logger.error("SSE client error: {}", e.getMessage());
        });
        return emitter;
    }

    private String toJson(User user) {
        return "{\"id\":" + user.getId() + ",\"name\":\"" + user.getFirstName() + "\",\"fingerprintId\":" + user.getFpId() + "}";
    }

    @GetMapping("/getAll")
    public List<User> getAll() {
        return userService.getAll();
    }

    @PostMapping("/enroll")
    public ResponseEntity<User> enrollUser(
            @RequestParam int fpId,
            @RequestParam String firstName,
            @RequestParam String lastName,
            @RequestParam String username,
            @RequestParam String password) {
        User user = userService.saveUser(fpId, firstName, lastName, username, password);
        return ResponseEntity.ok(user);
    }
}
