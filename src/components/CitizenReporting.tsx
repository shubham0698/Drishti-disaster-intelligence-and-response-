import React, { useState } from 'react';
import { MessageSquare, Send, CheckCircle2, AlertTriangle, MapPin, Users, Phone, ShieldCheck, User } from 'lucide-react';

interface CitizenReport {
  id: string;
  name: string;
  phone: string;
  location: string;
  category: string;
  depthFt: number;
  peopleStranded: number;
  urgency: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  status: 'RESCUE_DISPATCHED' | 'VERIFIED' | 'LOGGED';
  time: string;
  notes: string;
}

export const CitizenReporting: React.FC = () => {
  const [reports, setReports] = useState<CitizenReport[]>([
    {
      id: "CIT-8821",
      name: "Tsering Doma",
      phone: "+91 98620 44120",
      location: "Sonapur NH6 Market Sector (Near Bridge)",
      category: "Flash Mud Inundation & Debris Blockage",
      depthFt: 4.5,
      peopleStranded: 6,
      urgency: "CRITICAL",
      status: "RESCUE_DISPATCHED",
      time: "14m ago",
      notes: "Heavy mudflow entering shops and houses. 6 family members on roof."
    },
    {
      id: "CIT-8822",
      name: "Laishram Tomba",
      phone: "+91 94360 89102",
      location: "Lamphelpat Lowland Ward 4, Imphal",
      category: "Severe Waterlogging (First Floor Reached)",
      depthFt: 3.5,
      peopleStranded: 4,
      urgency: "HIGH",
      status: "VERIFIED",
      time: "28m ago",
      notes: "Imphal River backflow entering residential colony. Need evacuation boat."
    },
    {
      id: "CIT-8823",
      name: "Biren Saikia",
      phone: "+91 97060 11094",
      location: "Pandu Ghat Riparian Colony, Guwahati",
      category: "Brahmaputra Bank Erosion & Inundation",
      depthFt: 2.5,
      peopleStranded: 2,
      urgency: "MEDIUM",
      status: "LOGGED",
      time: "45m ago",
      notes: "Water approaching embankment. Cattle sheds need urgent relocation."
    }
  ]);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    location: '',
    category: 'Severe Waterlogging',
    depthFt: '3.0',
    peopleStranded: '0',
    urgency: 'HIGH' as 'CRITICAL' | 'HIGH' | 'MEDIUM',
    notes: ''
  });

  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.location) return;

    const newReport: CitizenReport = {
      id: `CIT-${Math.floor(8824 + Math.random() * 1000)}`,
      name: formData.name,
      phone: formData.phone || '+91 98XXX XXXXX',
      location: formData.location,
      category: formData.category,
      depthFt: parseFloat(formData.depthFt) || 2.0,
      peopleStranded: parseInt(formData.peopleStranded) || 0,
      urgency: formData.urgency,
      status: 'VERIFIED',
      time: 'Just now',
      notes: formData.notes || 'Reported via NER-EOC DRISHTI Citizen Portal.'
    };

    setReports([newReport, ...reports]);
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      setFormData({
        name: '',
        phone: '',
        location: '',
        category: 'Severe Waterlogging',
        depthFt: '3.0',
        peopleStranded: '0',
        urgency: 'HIGH',
        notes: ''
      });
    }, 2000);
  };

  return (
    <div className="flex-1 p-6 bg-[#0a0a0a] overflow-y-auto select-none space-y-6">
      {/* Banner */}
      <div className="p-5 bg-[#0d0d0d] border border-neutral-800 rounded-lg shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white font-display">Citizen SOS & Crowd-Sourced Telemetry</h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-mono">
                Crowd-Grounded Verification
              </span>
            </div>
            <p className="text-xs text-neutral-400">
              Direct field incident intake cross-referenced against Sentinel-1 SAR water masks and IoT gauges.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs text-neutral-400">
          <span>Active Reports: <strong className="text-white">{reports.length}</strong></span>
          <span>•</span>
          <span>Rescues Dispatched: <strong className="text-emerald-400">1 Team Active</strong></span>
        </div>
      </div>

      {/* Grid: Form & Live Reports Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Incident Submission Form (5 cols) */}
        <div className="lg:col-span-5 bg-[#0d0d0d] border border-neutral-800 rounded-lg p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Send className="w-3.5 h-3.5 text-emerald-400" />
              Log Field Flood Incident
            </h3>
            <span className="text-[10px] font-mono text-neutral-500">Citizen / Field Officer</span>
          </div>

          {isSubmitted ? (
            <div className="p-6 bg-emerald-950/30 border border-emerald-500/50 rounded-lg text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
              <p className="text-sm font-bold text-white">Incident Logged into NER-EOC System</p>
              <p className="text-xs text-neutral-300">Geo-coordinates cross-verified with SAR flood polygon.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="text-neutral-400 font-medium">Reporter Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Tsering Doma / Laishram Tomba"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-neutral-900 border border-neutral-700 rounded px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-neutral-400 font-medium">Contact Phone</label>
                  <input
                    type="tel"
                    placeholder="+91 98620 XXXXX"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-neutral-900 border border-neutral-700 rounded px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-neutral-400 font-medium">Water Depth (Feet)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={formData.depthFt}
                    onChange={(e) => setFormData({ ...formData, depthFt: e.target.value })}
                    className="w-full bg-neutral-900 border border-neutral-700 rounded px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-neutral-400 font-medium">Incident Location / Landmark</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sonapur NH6 Tunnel Sector / Lamphelpat Ward 4"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full bg-neutral-900 border border-neutral-700 rounded px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-neutral-400 font-medium">Stranded Citizens</label>
                  <input
                    type="number"
                    value={formData.peopleStranded}
                    onChange={(e) => setFormData({ ...formData, peopleStranded: e.target.value })}
                    className="w-full bg-neutral-900 border border-neutral-700 rounded px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-neutral-400 font-medium">Urgency Tier</label>
                  <select
                    value={formData.urgency}
                    onChange={(e) => setFormData({ ...formData, urgency: e.target.value as any })}
                    className="w-full bg-neutral-900 border border-neutral-700 rounded px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="CRITICAL">Critical (Rooftop / Imminent)</option>
                    <option value="HIGH">High (Road Submerged)</option>
                    <option value="MEDIUM">Medium (Farmland / Advisory)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-neutral-400 font-medium">Situation Notes / Details</label>
                <textarea
                  rows={2}
                  placeholder="Describe trapped elderly, road blockage, or livestock urgency..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full bg-neutral-900 border border-neutral-700 rounded px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold font-mono rounded uppercase tracking-wider transition-all shadow-lg shadow-emerald-600/20"
              >
                Submit Verified SOS Report
              </button>
            </form>
          )}
        </div>

        {/* Right: Live Reports Feed (7 cols) */}
        <div className="lg:col-span-7 bg-[#0d0d0d] border border-neutral-800 rounded-lg p-5 shadow-xl space-y-4">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Verified Field SOS Telemetry Stream
          </h3>

          <div className="space-y-3">
            {reports.map((rep) => {
              const isCritical = rep.urgency === 'CRITICAL';
              return (
                <div
                  key={rep.id}
                  className={`p-3.5 rounded-lg border transition-all ${
                    isCritical
                      ? 'bg-red-950/20 border-red-800/60'
                      : 'bg-neutral-900/40 border-neutral-800'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded ${
                        isCritical
                          ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                          : 'bg-orange-500/20 text-orange-400'
                      }`}>
                        {rep.urgency}
                      </span>
                      <span className="text-xs font-bold text-white font-mono">{rep.id}</span>
                      <span className="text-[10px] text-neutral-500 font-mono">{rep.time}</span>
                    </div>

                    <span className="text-[10px] font-mono px-2 py-0.5 bg-neutral-800 text-emerald-300 rounded border border-neutral-700">
                      {rep.status === 'RESCUE_DISPATCHED' ? '🚤 NDRF Boat Dispatched' : '✓ Verified by NER-EOC'}
                    </span>
                  </div>

                  <p className="text-xs font-bold text-neutral-200 flex items-center gap-1.5 mb-1">
                    <MapPin className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    {rep.location}
                  </p>

                  <p className="text-xs text-neutral-300 mb-2 leading-relaxed">{rep.notes}</p>

                  <div className="flex flex-wrap items-center justify-between text-[11px] font-mono text-neutral-400 pt-2 border-t border-neutral-800/60">
                    <span>Reporter: <strong className="text-white">{rep.name}</strong> ({rep.phone})</span>
                    <span>Water: <strong className="text-cyan-400">{rep.depthFt} ft</strong> • Stranded: <strong className="text-red-400">{rep.peopleStranded}</strong></span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
