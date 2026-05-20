import { useState, useEffect } from 'react'
import { Map } from './map_ui.jsx'

const nextPosition = (positions) => {
    const n = positions.length
    const [lat1, lng1] = positions[n - 2]
    const [lat2, lng2] = positions[n - 1]
    return [lat2 + (lat2 - lat1), lng2 + (lng2 - lng1)]
}

export const TrackMap = () => {
    const INITIAL_TRACKS = [
        {
            id: 1, label: 'AA-101', color: '#00ff88',
            positions: [[51.5, -0.1], [52.0, 0.8], [52.5, 2.0]]
        },
        {
            id: 2, label: 'BA-202', color: '#00cfff',
            positions: [[48.8, 2.3], [49.5, 3.5], [50.2, 4.8]]
        },
        {
            id: 3, label: 'LH-303', color: '#ffcc00',
            positions: [[53.5, 9.9], [52.8, 11.2], [52.0, 12.5]]
        },
    ]

    const [tracks, setTracks] = useState(INITIAL_TRACKS)

    useEffect(() => {
        const id = setInterval(() => {
            setTracks(prev => prev.map(t => ({
                ...t,
                positions: [
                    ...t.positions.slice(-8),  // keep last 8 pts as trail
                    nextPosition(t.positions),
                ],
            })))
        }, 1200)
        return () => clearInterval(id)
    }, [])
    return <Map tracks={tracks}/>

}