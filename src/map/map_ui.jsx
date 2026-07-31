import { Fragment } from 'react'
import { MapContainer, TileLayer, Polyline, Marker, Tooltip, Popup, Circle } from 'react-leaflet'
import L from 'leaflet'

export const Map = ({ tracks, radar }) => {
    return (
        <div style={{ position: 'relative', height: '100%', width: '100%' }}>
            <MapContainer center={[47.665, 9.446]} zoom={6} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                    attribution='&copy; OpenStreetMap &copy; CARTO'
                />

                {/* Radar Station Layer */}
                {radar && (
                    <Fragment>
                        <Circle 
                            center={radar.position}
                            radius={50000} 
                            pathOptions={{ color: '#3f51b5', fillColor: '#3f51b5', fillOpacity: 0.05, weight: 1, dashArray: '5, 5' }}
                        />
                        <Marker position={radar.position}>
                            <Tooltip direction="top" offset={[0, -10]}>
                                <strong>Radar Station Base</strong>
                            </Tooltip>
                            <Popup>
                                <div style={{ fontFamily: 'sans-serif', fontSize: '12px', minWidth: '180px' }}>
                                    <h4 style={{ margin: '0 0 8px 0', borderBottom: '1px solid #3f51b5', paddingBottom: '4px', color: '#3f51b5' }}>
                                        Radar System Info
                                    </h4>
                                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                        <tbody>
                                            <tr><td><strong>Frequency:</strong></td><td style={{ textAlign: 'right' }}>{radar.txFrequency}</td></tr>
                                            <tr><td><strong>TX Power:</strong></td><td style={{ textAlign: 'right' }}>{radar.txPower}</td></tr>
                                            <tr><td><strong>PRF:</strong></td><td style={{ textAlign: 'right' }}>{radar.prf}</td></tr>
                                            <tr><td><strong>Pulse Width:</strong></td><td style={{ textAlign: 'right' }}>{radar.pulseWidth}</td></tr>
                                            <tr><td><strong>Antenna Gain:</strong></td><td style={{ textAlign: 'right' }}>{radar.antennaGain}</td></tr>
                                        </tbody>
                                    </table>
                                </div>
                            </Popup>
                        </Marker>
                    </Fragment>
                )}

                {/* Target Aircraft Layers */}
                {tracks.map(track => {
                    const head = track.positions.at(-1)
                    if (!head) return null

                    const planeIcon = L.divIcon({
                        html: `<img src="plane_icon.svg" style="transform: rotate(${track.heading + 60}deg); width: 24px; height: 24px;" />`,
                        className: 'custom-plane-icon',
                        iconSize: [24, 24],
                        iconAnchor: [12, 12]
                    })

                    const tel = track.telemetry || {}

                    return (
                        <Fragment key={track.id}>
                            <Polyline key={`trail-${track.id}`}
                                      positions={track.positions}
                                      color={track.color}
                                      weight={1.5}
                                      opacity={0.6}
                            />
                            
                            <Marker key={`plane-${track.id}`}
                                    position={head}
                                    icon={planeIcon}
                            >
                                <Tooltip direction="top" offset={[0, -10]}>
                                    <strong>{track.label}</strong>
                                    {tel.radialVelocity !== undefined && (
                                        <div>Speed: {tel.radialVelocity.toFixed(1)} m/s</div>
                                    )}
                                </Tooltip>

                                <Popup minWidth={220}>
                                    <div style={{ fontFamily: 'sans-serif', fontSize: '12px' }}>
                                        <h4 style={{ margin: '0 0 8px 0', borderBottom: '1px solid #ccc', paddingBottom: '4px' }}>
                                            Telemetry: {track.id}
                                        </h4>
                                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                            <tbody>
                                                <tr>
                                                    <td style={{ fontWeight: 'bold', padding: '2px 0' }}>Range:</td>
                                                    <td style={{ textAlign: 'right' }}>{tel.distanceToRadar ? `${(tel.distanceToRadar / 1000).toFixed(2)} km` : 'N/A'}</td>
                                                </tr>
                                                <tr>
                                                    <td style={{ fontWeight: 'bold', padding: '2px 0' }}>Radial Vel:</td>
                                                    <td style={{ textAlign: 'right' }}>{tel.radialVelocity ? `${tel.radialVelocity.toFixed(1)} m/s` : 'N/A'}</td>
                                                </tr>
                                                <tr>
                                                    <td style={{ fontWeight: 'bold', padding: '2px 0' }}>Azimuth:</td>
                                                    <td style={{ textAlign: 'right' }}>{tel.azimuth ? `${tel.azimuth.toFixed(2)}°` : 'N/A'}</td>
                                                </tr>
                                                <tr>
                                                    <td style={{ fontWeight: 'bold', padding: '2px 0' }}>Elevation:</td>
                                                    <td style={{ textAlign: 'right' }}>{tel.elevation ? `${tel.elevation.toFixed(2)}°` : 'N/A'}</td>
                                                </tr>
                                                <tr>
                                                    <td style={{ fontWeight: 'bold', padding: '2px 0' }}>Rx Power:</td>
                                                    <td style={{ textAlign: 'right' }}>{tel.receivedPower ? `${tel.receivedPower.toFixed(1)} dBW` : 'N/A'}</td>
                                                </tr>
												<tr>
                                                    <td style={{ fontWeight: 'bold', padding: '2px 0' }}>In View:</td>
                                                    <td style={{ textAlign: 'right' }}>{tel.in_view ? 'Yes': 'No'}</td>
                                                </tr>
                                                <tr>
                                                    <td style={{ fontWeight: 'bold', padding: '2px 0' }}>Heading:</td>
                                                    <td style={{ textAlign: 'right' }}>{track.heading ? `${track.heading.toFixed(1)}°` : '0°'}</td>
                                                </tr>
                                                <tr style={{ borderTop: '1px dashed #eee' }}>
                                                    <td style={{ color: '#666', padding: '4px 0 2px 0' }}>Msg Count:</td>
                                                    <td style={{ textAlign: 'right', color: '#666', padding: '4px 0 2px 0' }}>{tel.messageCount || 0}</td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </Popup>
                            </Marker>
                        </Fragment>
                    )
                })}
            </MapContainer>
        </div>
    )
}

export const TrackTracker = ({ tracks }) => {
    return tracks;
}