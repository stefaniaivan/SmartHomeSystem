# Smart Home Automation System

IoT-based home automation system developed as a Bachelor’s Thesis at the Faculty of Automation and Computer Science, Technical University of Cluj-Napoca, Computer Science specialization.

## Description

A complete residential automation system with a three-tier cloud-native architecture consisting of hardware (Arduino Yun), backend (Spring Boot), and frontend (React). The system integrates climate control, automated irrigation, smart lighting, security, and biometric authentication, all remotely accessible through a web interface.

## Architecture

* **Frontend:** React, hosted on AWS S3
* **Backend:** Spring Boot, hosted on AWS Elastic Beanstalk
* **Database:** MySQL hosted on AWS RDS
* **Hardware:** Arduino Yun (ATmega32U4 + Linux processor)

## Features

* **Climate Control** — temperature and humidity monitoring (DHT11), hysteresis-based fan control, and manual/automatic operating modes
* **Automated Irrigation** — soil moisture monitoring and pump control based on a configurable threshold
* **Smart Lighting** — addressable RGB LED strip with automatic activation upon presence detection
* **Security** — motion detection (HC-SR04) and real-time intrusion alerts
* **Gas Detection** — MQ-2 sensor with alerts when the calibrated threshold is exceeded
* **Hybrid Authentication** — credential-based authentication (JWT) and fingerprint authentication, with automatic application of user preferences
* **Time-Based Automation** — customizable daily schedules for waking up, leaving home, and sleeping

## Technologies

* **Backend:** Java, Spring Boot, Spring Security, Spring Data JPA, WebSocket/STOMP, Server-Sent Events
* **Frontend:** React, JavaScript, CSS
* **Hardware:** Arduino Yun, C
* **Database:** MySQL
* **Cloud:** AWS (S3, Elastic Beanstalk, RDS)
* **Security:** JWT

## Communication

Communication between system components uses multiple protocols, selected according to the specific data flow:

* **HTTP/REST with JWT** — web interface ↔ server
* **Polling (2s)** — server → Arduino, for command transmission
* **Server-Sent Events** — biometric authentication notifications
* **WebSocket/STOMP** — real-time security alerts

