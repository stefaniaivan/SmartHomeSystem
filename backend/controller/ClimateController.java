package com.licenta.smarthome.controller;

import com.licenta.smarthome.entity.Climate;
import com.licenta.smarthome.service.ClimateService;
import com.licenta.smarthome.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/climate")
@CrossOrigin
public class ClimateController {
    @Autowired
    private ClimateService climateService;

    public ClimateController(ClimateService climateService){
        this.climateService = climateService;
    }

    @PostMapping("/save")
    public ResponseEntity<String> save(@RequestParam double temperature, @RequestParam double humidity){
        climateService.saveClimate(temperature,humidity);
        return ResponseEntity.status(HttpStatus.CREATED).body("Data saved!");
    }

    @GetMapping("/getAll")
    public List<Climate> getAllClimate(){
        return climateService.getAllClimate();
    }

}
