import { useState, useEffect } from 'react'
import mqtt from 'mqtt'
import { Map } from './map_ui.jsx'

const ecefToLLA = (x, y, z) => {
    const a = 6378137.0;
    const f = 1 / 298.257223563;
    const b = a * (1 - f);
    const e2 = (a**2 - b**2) / a**2;
    const ep2 = (a**2 - b**2) / b**2;

    const p = Math.sqrt(x**2 + y**2);
    const th = Math.atan2(a * z, b * p);
    const lon = Math.atan2(y, x);
    const lat = Math.atan2(z + ep2 * b * Math.sin(th)**3, p - e2 * a * Math.cos(th)**3);

    return [lat * (180 / Math.PI), lon * (180 / Math.PI)];
};

const calculateBearing = (startLat, startLng, destLat, destLng) => {
    const startLatRad = (startLat * Math.PI) / 180;
    const startLngRad = (startLng * Math.PI) / 180;
    const destLatRad = (destLat * Math.PI) / 180;
    const destLngRad = (destLng * Math.PI) / 180;

    const y = Math.sin(destLngRad - startLngRad) * Math.cos(destLatRad);
    const x = Math.cos(startLatRad) * Math.sin(destLatRad) -
              Math.sin(startLatRad) * Math.cos(destLatRad) * Math.cos(destLngRad - startLngRad);
    
    const brng = Math.atan2(y, x);
    return ((brng * 180) / Math.PI + 360) % 360;
};

export const TrackMap = () => {
    const [tracks, setTracks] = useState([])
	
	const radarConfig = {
        position: [47.66561875242543, 9.44627300553983],
        txFrequency: "2.9 GHz",
        txPower: "25 kW",
        prf: "1,200 Hz",
        pulseWidth: "1 µs",
        antennaGain: "38 dB"
    }
    useEffect(() => {
		const brokerUrl = import.meta.env.VITE_MQTT_BROKER_URL || 'ws://localhost:8083';
		const client = mqtt.connect(brokerUrl);

        client.on('connect', () => client.subscribe('tracks'))

        client.on('message', (topic, message) => {
            const data = JSON.parse(message.toString());
			
			if (!data || !data.position_ecef || !Array.isArray(data.position_ecef)) {
				console.warn("Received incomplete or malformed track data:", data);
				return; 
			}
            
            const [lat, lng] = ecefToLLA(
                data.position_ecef[0], 
                data.position_ecef[1], 
                data.position_ecef[2]
            )
            const telemetry = {
                distanceToRadar: data.distance_to_radar_m,
                radialVelocity: data.radial_velocity_m_s,
                azimuth: data.azimuth_deg,
                elevation: data.elevation_deg,
                receivedPower: data.received_power_dbw,
                messageCount: data.message_count,
                simulatedObjects: data.simulated_objects,
                angleDeg: data.angle_between_vectors_deg,
				in_view: data.in_view_cone
            }
            setTracks(prev => {
                const id = data.entity_id 
                const existing = prev.find(t => t.id === id)
                const newPos = [lat, lng]

                if (existing) {
                    const updatedPositions = [...existing.positions.slice(-8), newPos]
                    const lastPos = existing.positions.at(-1)
                    const heading = calculateBearing(lastPos[0], lastPos[1], lat, lng)

                    return prev.map(t => t.id === id ? {
                        ...t,
                        positions: updatedPositions,
                        heading: heading,
                        telemetry: telemetry
                    } : t)
                } else {
                    return [...prev, { 
                        id: id, 
                        label: `Target-ID: ${id}`, 
                        color: '#ff0000', 
                        positions: [newPos],
                        heading: 0,
                        telemetry: telemetry
                    }]
                }
            })
        })

        return () => client.end()
    }, [])

    return <Map tracks={tracks} radar={radarConfig}/>
}