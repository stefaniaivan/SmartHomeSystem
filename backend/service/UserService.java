package com.licenta.smarthome.service;

import com.licenta.smarthome.entity.User;
import com.licenta.smarthome.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserPreferencesService preferencesService;

    public UserService(UserRepository userRepository){
        this.userRepository = userRepository;
    }

    public User authByFingerprint(int fpId){
        return userRepository.findByFpId(fpId);
    }

    public List<User> getAll(){
        return userRepository.findAll();
    }

    public User saveUser(int fpId, String firstName, String lastName,
                         String username, String password) {
        User user = new User();
        user.setFpId(fpId);
        user.setFirstName(firstName);
        user.setLastName(lastName);
        user.setUsername(username);
        user.setPassword(password);
        User savedUser = userRepository.save(user);

        preferencesService.createDefaultPreferences(savedUser);

        return savedUser;
    }

    public User findByUsername(String username) {
        return userRepository.findByUsername(username);
    }
}