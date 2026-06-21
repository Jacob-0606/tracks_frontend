import { Fragment } from 'react'
import { MapContainer, TileLayer, Polyline, Marker, Tooltip } from 'react-leaflet'
import L from 'leaflet'

const createAircraftIcon = (heading = 0) =>
    L.divIcon({
        className: 'aircraft-icon',
        html: `<div style="transform: rotate(${heading -90}deg);">✈</div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
    })

export const Map = ({ tracks }) => {
    return (
        <div style={{ position: 'relative', height: '100%' }}>
            <MapContainer
                center={[51, 6]}
                zoom={5}
                style={{ height: '100%', width: '100%' }}
            >
                <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                    attribution="&copy; OpenStreetMap &copy; CARTO"
                />

                {tracks.map((track) => {
                    const head = track.positions.at(-1)

                    return (
                        <Fragment key={track.id}>
                            <Polyline
                                positions={track.positions}
                                color={track.color}
                                weight={1.5}
                                opacity={0.6}
                            />

                            <Marker
                                position={head}
                                icon={createAircraftIcon(track.heading ?? 0)}
                            >
                                <Tooltip direction="right" offset={[10, 0]}>
                                    <div>
                                        <strong>{track.label}</strong>
                                        <br />
                                        Callsign: {track.callsign ?? 'n/a'}
                                        <br />
                                        Speed: {track.speed ?? 'n/a'} m/s
                                        <br />
                                        Altitude: {track.altitude ?? 'n/a'} m
                                        <br />
                                        Heading: {track.heading ?? 'n/a'}°
                                    </div>
                                </Tooltip>
                            </Marker>
                        </Fragment>
                    )
                })}
            </MapContainer>
        </div>
    )
}

export const TrackTracker = ({ tracks }) => {
    return tracks
}