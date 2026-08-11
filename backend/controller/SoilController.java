package com.licenta.smarthome.controller;

import com.licenta.smarthome.entity.Soil;
import com.licenta.smarthome.service.ClimateService;
import com.licenta.smarthome.service.SoilService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/soil")
@CrossOrigin
public class SoilController {
    @Autowired
    private SoilService soilService;

    public SoilController(SoilService soilService){
        this.soilService = soilService;
    }

    @PostMapping("/save")
    public Soil saveSoil(@RequestParam int soilMoisture, @RequestParam int value){
        return soilService.saveSoil(soilMoisture, value);
    }

    @GetMapping("/getAll")
    public List<Soil> getAll(){
        return soilService.getAll();
    }
}
