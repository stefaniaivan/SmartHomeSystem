package com.licenta.smarthome.service;

import com.licenta.smarthome.entity.Soil;
import com.licenta.smarthome.repository.SoilRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class SoilService {

    @Autowired
    private SoilRepository soilRepository;

    public SoilService(SoilRepository soilRepository){
        this.soilRepository = soilRepository;
    }

    public Soil saveSoil(int soilMoisture, int value){
        Soil soil = new Soil();
        soil.setSoilMoisture(soilMoisture);
        soil.setValue(value);
        soil.setTimestamp(LocalDateTime.now());
        return soilRepository.save(soil);
    }

    public List<Soil> getAll(){
        return soilRepository.findAll();
    }
}
