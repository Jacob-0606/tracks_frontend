import {Fragment} from 'react'
import { MapContainer, TileLayer, Polyline,
    CircleMarker, Tooltip } from 'react-leaflet'

export const Map = ({tracks}) => {
    return (
        <div style={{ position: 'relative', height: '100%' }}>

            <MapContainer center={[51, 6]} zoom={5}
                          style={{ height: '100%', width: '100%' }}>

                <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                    attribution='&copy; OpenStreetMap &copy; CARTO'
                />

                {tracks.map(track => {
                    const head = track.positions.at(-1)
                    return (
                        <Fragment key={track.id}>
                            {/* Fading trail */}
                            <Polyline key={`trail-${track.id}`}
                                      positions={track.positions}
                                      color={track.color}
                                      weight={1.5}
                                      opacity={0.6}
                            />
                            {/* Current position blip */}
                            <CircleMarker key={`blip-${track.id}`}
                                          center={head}
                                          radius={6}
                                          color={track.color}
                                          fillColor={track.color}
                                          fillOpacity={1}
                                          weight={2}
                            >
                                <Tooltip permanent direction="right"
                                         offset={[10, 0]}>
                                    {track.label}
                                </Tooltip>
                            </CircleMarker>
                        </Fragment>
                    )
                })}
            </MapContainer>
        </div>
    )
}
export const TrackTracker = ({tracks}) =>{
    return tracks;
}

