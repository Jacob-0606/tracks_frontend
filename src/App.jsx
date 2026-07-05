import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import Navbar from './nav.jsx';
import {TrackMap} from './map/map_tracks.jsx';
import {RadarDashboard} from './analysis/range_doppler.jsx';

function AppContent() {
    const navigate = useNavigate();

    return (
        <div className="flex flex-col h-screen w-screen overflow-hidden bg-gray-100">
            <Navbar onSelectOption={(option) => navigate(`/${option}`)} />
            <main className="flex-1 min-h-0 relative">
                <Routes>
                    <Route path="/map" element={<TrackMap />} />
                    <Route path="/analysis" element={<RadarDashboard/>} />
                </Routes>
            </main>
        </div>
    );
}

function App() {
    return (
        <BrowserRouter>
            <AppContent />
        </BrowserRouter>
    );
}

export default App;