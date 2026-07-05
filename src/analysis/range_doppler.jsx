import React, { useState, useEffect } from 'react';
import mqtt from 'mqtt';
import Plot from 'react-plotly.js';

export const RadarDashboard = () => {
  const [client, setClient] = useState(null);
  const [mapData, setMapData] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Configure MQTT connection on component mount
  useEffect(() => {
	const brokerUrl = import.meta.env.VITE_MQTT_BROKER_URL || 'ws://localhost:8083';
    const mqttClient = mqtt.connect(brokerUrl);

    mqttClient.on('connect', () => {
      setIsConnected(true);
      console.log('Connected to MQTT Broker');
      mqttClient.subscribe('radar/response/rd_map');
    });

    mqttClient.on('close', () => {
      setIsConnected(false);
    });

    mqttClient.on('message', (topic, message) => {
      if (topic === 'radar/response/rd_map') {
		  var rawString = message.toString();
		 
        try {
				rawString = rawString.replace(/:\s*NaN\b/g, ': 0'); 
				rawString = rawString.replace(/,\s*NaN\b/g, ', 0'); 
				rawString = rawString.replace(/\[\s*NaN\b/g, '[0'); 
          const parsedData = JSON.parse(rawString);
          setMapData(parsedData);
        } catch (error) {
			console.error('Error Message:', error.message);
	  } 
	  finally {
          setIsLoading(false); // Stop loading animation once data arrives
        }
      }
    });

    setClient(mqttClient);

    // Cleanup connection when the component unmounts
    return () => {
      if (mqttClient) mqttClient.end();
    };
  }, []);

  // Function linked to the Tailwind button to request a new map
  const triggerMapUpdate = () => {
    if (client && isConnected) {
      setIsLoading(true);
      const requestPayload = { timestamp: Date.now() };
      client.publish('radar/request/rd_map', JSON.stringify(requestPayload));
    }
  };
return (
  /* 
    CRITICAL FIX 1: Changed min-h-screen to a flex layout that fills exactly the 
    remaining viewport height below your global navbar, preventing page overflow.
  */
  <div className="h-[calc(100vh-64px)] w-full bg-slate-900 text-slate-100 p-8 font-sans overflow-y-auto">
    
    {/* Header */}
    <header className="mb-8 border-b border-slate-800 pb-4 flex justify-between items-center">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Radar Signal Processing</h1>
        <p className="text-sm text-slate-400 mt-1">Real-time Range-Doppler Map Visualization</p>
      </div>
      
      {/* Connection Status Badge */}
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800 border border-slate-700 text-xs font-medium">
        <span className={`h-2.5 w-2.5 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
        {isConnected ? 'Broker Connected' : 'Broker Disconnected'}
      </div>
    </header>

    {/* Main Grid Layout */}
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
      
      {/* Left Side: Control Panel */}
      <div className="lg:col-span-1 bg-slate-800/50 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold mb-4 text-slate-200">Controls</h2>
            <p className="text-sm text-slate-400 mb-6 leading-relaxed">
              Click the button below to request an updated synthetic Range-Doppler Map matrix from the Python radar processing backend via MQTT.
            </p>
            
            {mapData && (
              <div className="space-y-3 bg-slate-900/60 p-4 rounded-xl border border-slate-800/80 text-xs">
                <div className="text-slate-500 uppercase font-bold tracking-wider text-[10px]">Target Info</div>
                <div className="flex justify-between"><span className="text-slate-400">Target ID:</span> <span className="font-mono text-indigo-400">{mapData.entity_id}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Doppler Bins:</span> <span className="font-mono">{mapData.doppler_axis?.length}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Range Bins:</span> <span className="font-mono">{mapData.range_axis?.length}</span></div>
              </div>
            )}
          </div>

          <button
            onClick={triggerMapUpdate}
            disabled={!isConnected || isLoading}
            className={`w-full py-3.5 px-5 rounded-xl font-semibold tracking-wide shadow-lg transition-all duration-200 transform active:scale-[0.98] flex items-center justify-center gap-2.5
              ${!isConnected 
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50 shadow-none' 
                : isLoading 
                  ? 'bg-indigo-600/50 text-indigo-200 cursor-wait'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white hover:shadow-indigo-600/20 hover:scale-[1.01]'
              }`}
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-5 w-5 text-indigo-200" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Processing Map...
              </>
            ) : (
              <>
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.253 8H18" />
                </svg>
                Update Current Map
              </>
            )}
          </button>
        </div>
      </div>

      {/* Right Side: Heatmap Area */}
      {/* 
        CRITICAL FIX 2: Reduced height constraints slightly to fit inside the new view box, 
        and left native scrollbars active on both axes.
      */}
      <div className="lg:col-span-3 bg-slate-800/30 border border-slate-800/60 rounded-2xl p-6 h-[500px] max-h-[500px] overflow-auto shadow-xl flex flex-col justify-start items-start">
        {mapData ? (
          <div className="w-full h-full overflow-auto flex justify-start items-start">
         <Plot
			  data={[
				{
				  /* 
					If your matrix is sent directly from Python without being transposed, 
					rows (y) are Doppler and columns (x) are Range!
				  */
				  z: mapData.matrix, 
				  x: mapData.range_axis,    // Match with columns (1024)
				  y: mapData.doppler_axis,  // Match with rows (256)
				  type: 'heatmap',
				  colorscale: 'Jet',
				  showscale: true,
				  colorbar: {
					title: 'Magnitude (dB)',
					titlefont: { color: '#94a3b8' },
					tickfont: { color: '#94a3b8' }
				  }
				},
			  ]}
			  layout={{
				title: {
				  text: `Range-Doppler Spectrum Matrix`,
				  font: { color: '#f8fafc', size: 16 }
				},
				paper_bgcolor: 'rgba(0,0,0,0)', 
				plot_bgcolor: 'rgba(0,0,0,0)',
				/* Update axis labels to match the swapped orientations */
				xaxis: { 
				  title: { text: 'Distance Range (m)', font: { color: '#94a3b8', size: 12 } },
				  tickfont: { color: '#64748b' },
				  gridcolor: '#1e293b'
				},
				yaxis: { 
				  title: { text: 'Radial Velocity (m/s)', font: { color: '#94a3b8', size: 12 } },
				  tickfont: { color: '#64748b' },
				  gridcolor: '#1e293b'
				},
				margin: { t: 60, b: 60, l: 80, r: 100 },
				width: 850,
				height: 420,
				autosize: false 
			  }}
			  config={{ responsive: false, displayModeBar: true }}
			/>
          </div>
        ) : (
          <div className="text-center max-w-sm mx-auto my-auto self-center">
            <div className="w-16 h-16 bg-slate-800 border border-slate-700 text-slate-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-inner">
              <svg className="h-8 w-8 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 002 2h2a2 2 0 002-2z" />
              </svg>
            </div>
            <h3 className="text-base font-semibold text-slate-300">No Map Generated Yet</h3>
            <p className="text-sm text-slate-500 mt-1.5">
              Make sure your broker status is connected, then click "Update Current Map" to fetch telemetry.
            </p>
          </div>
        )}
      </div>

    </div>
  </div>
);
}