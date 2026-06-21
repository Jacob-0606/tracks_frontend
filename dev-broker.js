import aedes from "aedes";
import { WebSocketServer, createWebSocketStream } from "ws";
import { createServer } from "http";
import net from "net";

const broker = aedes();

const mqttServer = net.createServer(broker.handle);
mqttServer.listen(1883, () => {
  console.log("MQTT TCP Broker läuft auf mqtt://localhost:1883");
});

const server = createServer();
const wss = new WebSocketServer({ server });

broker.on("client", (client) => {
  console.log("Client verbunden:", client.id);
});

broker.on("subscribe", (subs) => {
  console.log("Client subscribed:", subs.map((s) => s.topic));
});

wss.on("connection", (ws) => {
  const stream = createWebSocketStream(ws);
  broker.handle(stream);
});

server.listen(8083, () => {
  console.log("MQTT WebSocket Broker läuft auf ws://localhost:8083");
});