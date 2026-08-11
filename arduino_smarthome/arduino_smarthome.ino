#include <Adafruit_Fingerprint.h>
#include <Bridge.h>
#include <HttpClient.h>
#include <dht.h>
#include <FastLED.h>
#include <LiquidCrystal_I2C.h>

#define LED_PIN 4
#define LED_COUNT 11

CRGB leds[LED_COUNT];
dht DHT;
SoftwareSerial mySerial(8, 9);
Adafruit_Fingerprint finger = Adafruit_Fingerprint(&mySerial);
HttpClient client;
LiquidCrystal_I2C lcd(0x27, 16, 2);

int dht_sensor = 13;
int fanPin = 5;
int soilMoisturePin = A1;
int pumpPin = 7;
int trigPin = 11;
int echoPin = 10;
int gasPin = A2;

bool isAway = false;
bool ledOn = false;
bool gasAlertSent = false;
bool autoLightEnabled = true;
int soilMoistureValue = 0;
int moisturePercent = 0;

unsigned long lastMotionDetected = 0;
const unsigned long autoOffDelay = 8000;
unsigned long lastMotionCheck = 0;
unsigned long motionInterval = 5000;
unsigned long lastFingerprintCheck = 0;
const unsigned long fingerprintInterval = 1500;
unsigned long lastDHTRead = 0;
const unsigned long DHTInterval = 2000;
unsigned long lastDBSave = 0;
const unsigned long DBInterval = 60000;
unsigned long lastSoilRead = 0;
const unsigned long soilInterval = 2000;
unsigned long lastCommandCheck = 0;
const unsigned long commandInterval = 2000;
unsigned long lastGasCheck = 0;
const unsigned long gasInterval = 10000;

float temperature = 0;
float humidity = 0;
String currentMode = "off";
String currentSpeed = "low";
String pumpMode = "off";
bool pumpActive = false;
unsigned long pumpDuration = 5000;
int soilThreshold = 40;
const int gasThreshold = 200;
unsigned long lastWatered = 0;
unsigned long pumpStart = 0;

const char* BASE_URL = "http://smarthome-env.eba-ki8ius5q.eu-north-1.elasticbeanstalk.com";

void setup() {
  Serial.begin(9600);
  Bridge.begin();
  finger.begin(57600);
  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0);
  lcd.print("Smart Home");
  if (finger.verifyPassword()) {
    Serial.println(F("FP sensor detected!"));
  } else {
    Serial.println(F("Error FP sensor!"));
  }
  FastLED.addLeds<WS2812, LED_PIN, GRB>(leds, LED_COUNT);
  pinMode(fanPin, OUTPUT);
  digitalWrite(fanPin, LOW);
  pinMode(soilMoisturePin, INPUT);
  pinMode(pumpPin, OUTPUT);
  digitalWrite(pumpPin, LOW);
  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);
  pinMode(gasPin, INPUT);
}

void startPump();
void stopPump();
void setColor(int r, int g, int b) {
  for (int i = 0; i < LED_COUNT; i++) {
    leds[i] = CRGB(r, g, b);
  }
  FastLED.show();
}

void executeCommand(String cmd) {
  cmd.trim();
  Serial.println(F("Executing command: "));
  Serial.println(cmd);

  if (cmd.startsWith("fan/")) {
    cmd = cmd.substring(4);
    String mode = cmd.substring(0, cmd.indexOf('/'));
    cmd = cmd.substring(cmd.indexOf('/') + 1);
    String speed = cmd.substring(0, cmd.indexOf('/'));
    mode.trim(); speed.trim();

    Serial.println(F("Fan mode: ")); Serial.println(mode);
    Serial.println(F("Fan speed: ")); Serial.println(speed);

    if (mode == "off") {
      analogWrite(fanPin, 0);
      currentMode = "off";
    } else if (mode == "on" || mode == "heat" || mode == "cool") {
      int fanSpeed = (speed == "low") ? 75 : (speed == "medium") ? 155 : 255;
      analogWrite(fanPin, fanSpeed);
      currentMode = mode;
      currentSpeed = speed;
    }
  } else if (cmd.startsWith("pump/")) {
    cmd = cmd.substring(5);
    String mode = cmd.substring(0, cmd.indexOf('/'));
    cmd = cmd.substring(cmd.indexOf('/') + 1);
    pumpDuration = cmd.substring(0, cmd.indexOf('/')).toInt();
    cmd = cmd.substring(cmd.indexOf('/') + 1);
    soilThreshold = cmd.toInt();
    mode.trim();

    if (mode == "on") startPump();
    else if (mode == "off") stopPump();
    else pumpMode = mode;

  } else if (cmd.startsWith("led/")) {
    cmd = cmd.substring(4);
    String mode = cmd.substring(0, cmd.indexOf('/'));
    mode.trim();

    if (mode == "off") {
      ledOn = false;
      FastLED.clear();
      FastLED.show();
    } else if (mode == "on") {
      cmd = cmd.substring(cmd.indexOf('/') + 1);
      int r = cmd.substring(0, cmd.indexOf('/')).toInt();
      cmd = cmd.substring(cmd.indexOf('/') + 1);
      int g = cmd.substring(0, cmd.indexOf('/')).toInt();
      cmd = cmd.substring(cmd.indexOf('/') + 1);
      int b = cmd.toInt();
      setColor(r, g, b);
      ledOn = true;
    }
  } else if (cmd.startsWith("motion/")) {
    String mode = cmd.substring(7);
    mode.trim();
    if (mode == "away") {
      isAway = true;
      autoLightEnabled = false;
      ledOn = false;
      FastLED.clear();
      FastLED.show();
    } else if (mode == "home_nolight") {
      isAway = false;
      autoLightEnabled = false;
    } else {
      isAway = false;
      autoLightEnabled = true;
    }
  } else if (cmd.startsWith("enroll/")) {
    int fpId = cmd.substring(7).toInt();
    Serial.println(F("Enrolling FP ID: "));
    Serial.println(fpId);
    enrollFingerprint(fpId);
  }

}

void checkPendingCommands() {
  String url = String(BASE_URL) + "/device/commands/pending";

  if (client.get(url) == 0) {
    String body = "";
    while (client.available()) {
      body += (char)client.read();
    }
    body.trim();
    if (body.length() == 0) return;
    executeCommand(body);
  }
}

void loop() {
  unsigned long currentMillis = millis();

  if (currentMillis - lastFingerprintCheck >= fingerprintInterval) {
    lastFingerprintCheck = currentMillis;
    int fingerprintID = getFingerprintID();
    if (fingerprintID > 0) {
      Serial.print(F("FP OK: "));
      Serial.println(fingerprintID);
      sendToBackend(fingerprintID);
    } else if (fingerprintID == 0) {
      sendAlertToBackend("Unauthorized access!");
    }
  }

  if (currentMillis - lastDHTRead >= DHTInterval) {
    lastDHTRead = currentMillis;
    DHT.read11(dht_sensor);
    temperature = DHT.temperature;
    humidity = DHT.humidity;
  }

  if (currentMillis - lastDBSave >= DBInterval) {
    lastDBSave = currentMillis;
    sendClimateToBackend(temperature, humidity);
    sendSoilMoistureToBackend(moisturePercent);
    lcd.clear();
    lcd.setCursor(0, 0);
    lcd.print(F("Temp: "));
    lcd.print(temperature, 1);
    lcd.print(F(" C"));

    lcd.setCursor(0, 1);
    lcd.print(F("Hum:  "));
    lcd.print(humidity, 0);
    lcd.print(F(" %"));
  }

  if (currentMillis - lastSoilRead >= soilInterval) {
    lastSoilRead = currentMillis;
    soilMoistureValue = analogRead(soilMoisturePin);
    moisturePercent = map(soilMoistureValue, 1023, 0, 0, 100);
  }

  if (pumpActive) {
    if (pumpStart == 0) pumpStart = currentMillis;
    if ((unsigned long)(currentMillis - pumpStart) >= pumpDuration) {
      stopPump();
    }
  }

  if (currentMillis - lastMotionCheck >= motionInterval) {
    lastMotionCheck = currentMillis;
    long distance = readUltrasonic();
    if (distance > 1 && distance < 30) {
      if (isAway) {
        sendAlertToBackend("Motion detected!");
      } else if (autoLightEnabled) {
        lastMotionDetected = currentMillis;
        if (!ledOn) {
          ledOn = true;
          setColor(255, 180, 80);
        }
      }
    }
  }
  if (!isAway && ledOn && lastMotionDetected > 0 &&
      (currentMillis - lastMotionDetected >= autoOffDelay)) {
    ledOn = false;
    FastLED.clear();
    FastLED.show();
    lastMotionDetected = 0;
  }

  if (currentMillis - lastCommandCheck >= commandInterval) {
    lastCommandCheck = currentMillis;
    checkPendingCommands();
  }

  if (currentMillis - lastGasCheck >= gasInterval) {
    lastGasCheck = currentMillis;
    int gasValue = analogRead(gasPin);
    if (millis() > 30000 && gasValue > gasThreshold && !gasAlertSent) {
      sendAlertToBackend("Gas/Smoke detected!");
      gasAlertSent = true;
    }

    if (gasValue < gasThreshold - 30) {
      gasAlertSent = false;
    }
  }
}

long readUltrasonic() {
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);
  long duration = pulseIn(echoPin, HIGH);
  return duration * 0.034 / 2;
}

void startPump() {
  digitalWrite(pumpPin, HIGH);
  pumpActive = true;
  pumpStart = 0;
}

void stopPump() {
  digitalWrite(pumpPin, LOW);
  pumpActive = false;
  pumpStart = 0;
  lastWatered = millis();
}

int getFingerprintID() {
  uint8_t p = finger.getImage();
  if (p != FINGERPRINT_OK) return -1;
  p = finger.image2Tz();
  if (p != FINGERPRINT_OK) return -1;
  p = finger.fingerFastSearch();
  if (p != FINGERPRINT_OK) {
    Serial.println(F("Unknown fingerprint!"));
    return 0;
  }
  return finger.fingerID;
}

void enrollFingerprint(int id) {
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print("Place finger");

  int p = -1;
  while (p != FINGERPRINT_OK) {
    p = finger.getImage();
    delay(100);
  }
  finger.image2Tz(1);

  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print("Remove finger");
  delay(2000);

  p = -1;
  while (p != FINGERPRINT_OK) {
    p = finger.getImage();
    delay(100);
  }
  finger.image2Tz(2);
  finger.createModel();
  finger.storeModel(id);

  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print("Saved FP with ID:");
  lcd.setCursor(0, 1);
  lcd.print(id);
  delay(2000);
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print(F("Smart Home"));
}

void sendToBackend(int fingerprintID) {
  String url = String(BASE_URL) + "/user/auth/fp/" + String(fingerprintID);
  Serial.print(F("Request sent: "));
  Serial.println(url);
  client.get(url);
}

void sendClimateToBackend(float temperature, float humidity) {
  String url = String(BASE_URL) + "/climate/save";
  String data = "temperature=";
  data += String(temperature, 1);
  data += "&humidity=";
  data += String(humidity, 1);
  client.post(url, data);
}

void sendSoilMoistureToBackend(int moisturePercent) {
  String url = String(BASE_URL) + "/soil/save";
  String data = "soilMoisture=";
  data += String(moisturePercent);
  data += "&value=";
  data += String(soilMoistureValue);
  client.post(url, data);
}

void sendAlertToBackend(String message) {
  String url = String(BASE_URL) + "/alert/saveAlert";
  String data = "message=" + message;
  Serial.print(F("Request sent: "));
  Serial.println(url);
  client.post(url, data);
}
