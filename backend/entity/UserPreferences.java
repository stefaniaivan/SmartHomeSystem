package com.licenta.smarthome.entity;

import jakarta.persistence.*;

@Entity
public class UserPreferences {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", unique = true)
    private User user;

    private Boolean autoPreferences = false;

    private Integer preferredR = 255;
    private Integer preferredG = 180;
    private Integer preferredB = 80;

    private Double preferredTemp = 22.0;
    private Double sleepTemp = 18.0;
    private Double ecoTemp = 16.0;

    private String wakeTime = "07:00";
    private String sleepTime = "23:00";

    private String workDays = "1,2,3,4,5";
    private String workStart = "08:00";
    private String workEnd = "17:00";

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public Boolean getAutoPreferences() {
        return autoPreferences;
    }

    public void setAutoPreferences(Boolean autoPreferences) {
        this.autoPreferences = autoPreferences;
    }

    public Integer getPreferredR() {
        return preferredR;
    }

    public void setPreferredR(Integer preferredR) {
        this.preferredR = preferredR;
    }

    public Integer getPreferredG() {
        return preferredG;
    }

    public void setPreferredG(Integer preferredG) {
        this.preferredG = preferredG;
    }

    public Integer getPreferredB() {
        return preferredB;
    }

    public void setPreferredB(Integer preferredB) {
        this.preferredB = preferredB;
    }

    public Double getPreferredTemp() {
        return preferredTemp;
    }

    public void setPreferredTemp(Double preferredTemp) {
        this.preferredTemp = preferredTemp;
    }

    public Double getSleepTemp() {
        return sleepTemp;
    }

    public void setSleepTemp(Double sleepTemp) {
        this.sleepTemp = sleepTemp;
    }

    public Double getEcoTemp() {
        return ecoTemp;
    }

    public void setEcoTemp(Double ecoTemp) {
        this.ecoTemp = ecoTemp;
    }

    public String getWakeTime() {
        return wakeTime;
    }

    public void setWakeTime(String wakeTime) {
        this.wakeTime = wakeTime;
    }

    public String getSleepTime() {
        return sleepTime;
    }

    public void setSleepTime(String sleepTime) {
        this.sleepTime = sleepTime;
    }

    public String getWorkDays() {
        return workDays;
    }

    public void setWorkDays(String workDays) {
        this.workDays = workDays;
    }

    public String getWorkStart() {
        return workStart;
    }

    public void setWorkStart(String workStart) {
        this.workStart = workStart;
    }

    public String getWorkEnd() {
        return workEnd;
    }

    public void setWorkEnd(String workEnd) {
        this.workEnd = workEnd;
    }
}