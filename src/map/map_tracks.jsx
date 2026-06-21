import { useState, useEffect } from 'react'
import mqtt from 'mqtt'
import { Map } from './map_ui.jsx'

const ecefToLLA = (x, y, z) => {
    const a = 6378137.0
    const f = 1 / 298.257223563
    const b = a * (1 - f)
    const e2 = (a ** 2 - b ** 2) / a ** 2
    const ep2 = (a ** 2 - b ** 2) / b ** 2

    const p = Math.sqrt(x ** 2 + y ** 2)
    const th = Math.atan2(a * z, b * p)
    const lon = Math.atan2(y, x)
    const lat = Math.atan2(
        z + ep2 * b * Math.sin(th) ** 3,
        p - e2 * a * Math.cos(th) ** 3
    )

    return [lat * (180 / Math.PI), lon * (180 / Math.PI)]
}

export const TrackMap = () => {
    const [tracks, setTracks] = useState([])

    useEffect(() => {
        const client = mqtt.connect('ws://localhost:8083')

        client.on('connect', () => {
            client.subscribe('tracks')
        })

        client.on('message', (topic, message) => {
            const data = JSON.parse(message.toString())

            if (!data || !data.position_ecef || !Array.isArray(data.position_ecef)) {
                console.warn('Received incomplete or malformed track data:', data)
                return
            }

            const [lat, lng] = ecefToLLA(
                data.position_ecef[0],
                data.position_ecef[1],
                data.position_ecef[2]
            )

            const newPos = [lat, lng]
            const id = data.entity_id

            setTracks((prev) => {
                const existing = prev.find((t) => t.id === id)

                if (existing) {
                    return prev.map((t) =>
                        t.id === id
                            ? {
                                  ...t,
                                  positions: [...t.positions, newPos],
                                  speed: data.speed,
                                  altitude: data.altitude,
                                  heading: data.heading,
                                  callsign: data.callsign,
                              }
                            : t
                    )
                }

                return [
                    ...prev,
                    {
                        id,
                        label: `Target-ID: ${id}`,
                        color: '#ff0000',
                        positions: [newPos],
                        speed: data.speed,
                        altitude: data.altitude,
                        heading: data.heading,
                        callsign: data.callsign,
                    },
                ]
            })
        })

        return () => client.end()
    }, [])

    return <Map tracks={tracks} />
}