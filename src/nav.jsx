import { useState } from 'react';

const Navbar = ({ onSelectOption }) => {
  const [activeDropdown, setActiveDropdown] = useState(null);

  const navConfig = [
    { label: 'Home', href: '/' },
    {
      label: 'Tracks',
      type: 'dropdown',
      options: [
        { label: 'Map' , option: 'map' },
        { label: 'Analysis', option: 'analysis' },
      ],
    },
  ];

  const handleModeClick = (option) => {
    onSelectOption(option);
    setActiveDropdown(null);
  };

  return (
    <nav className="w-full bg-slate-900 border-b border-slate-800 text-slate-200 z-[1010] h-16 shadow-lg">
      <div className="max-w-7xl mx-auto h-full px-4 flex items-center justify-between">

        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2 cursor-pointer">
            <img src="/hen_logo.png" alt="logo" className="w-30 h-30 object-contain"/>
              <span className="text-xl font-bold tracking-tight">
                <span className="text-white-500">Radarsimulation</span>
              </span>
          </div>


          <div className="hidden md:flex items-center gap-1">
            {navConfig.map((item, idx) => (
              <div key={idx} className="relative group">
                {item.type === 'dropdown' ? (
                  <button
                    onClick={() => setActiveDropdown(activeDropdown === idx ? null : idx)}
                    className={`px-4 py-2 rounded-md hover:bg-slate-800 transition-all flex items-center gap-1 ${activeDropdown === idx ? 'text-blue-400 bg-slate-800' : ''}`}
                  >
                    {item.label}
                    <svg className={`w-4 h-4 transition-transform ${activeDropdown === idx ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                  </button>
                ) : (
                  <a href={item.href} className="px-4 py-2 rounded-md hover:bg-slate-800 hover:text-white transition-all">
                    {item.label}
                  </a>
                )}

                {item.type === 'dropdown' && activeDropdown === idx && (
                  <>
                    <div className="fixed inset-0 z-[-1]" onClick={() => setActiveDropdown(null)} />
                    <div className="absolute top-full left-0 mt-2 w-56 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                      <div className="p-2">
                        {item.options.map((opt, oIdx) => (
                          <button
                            key={oIdx}
                            onClick={() => handleModeClick(opt.option)}
                            className="w-full text-left px-4 py-3 text-sm rounded-lg hover:bg-blue-600 hover:text-white transition-colors flex items-center justify-between group/item"
                          >
                            {opt.label}
                            <span className="opacity-0 group-hover/item:opacity-100 transition-opacity">→</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;