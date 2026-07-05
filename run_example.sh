 docker build --build-arg VITE_MQTT_BROKER_URL="ws://localhost:8083" -t react-radar-map .
 
 docker run -d -p 3000:80 react-radar-map