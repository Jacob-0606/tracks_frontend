FROM node:22.17.1-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .

# Receive the variable from the build command and make it visible to Vite
ARG VITE_MQTT_BROKER_URL
ENV VITE_MQTT_BROKER_URL=$VITE_MQTT_BROKER_URL

RUN npm run build

FROM nginx:1.27-alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]