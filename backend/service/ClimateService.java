package com.licenta.smarthome.service;

import com.licenta.smarthome.entity.Climate;
import com.licenta.smarthome.repository.ClimateRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ClimateService {
    @Autowired
    private ClimateRepository climateRepository;

    public ClimateService(ClimateRepository climateRepository){
        this.climateRepository = climateRepository;
    }

    public Climate saveClimate(double temperature, double humidity){
        Climate climate = new Climate();
        climate.setTemperature(temperature);
        climate.setHumidity(humidity);
        climate.setTimestamp(LocalDateTime.now());
        return climateRepository.save(climate);
    }

    public List<Climate> getAllClimate(){
        return climateRepository.findAll();
    }
}
