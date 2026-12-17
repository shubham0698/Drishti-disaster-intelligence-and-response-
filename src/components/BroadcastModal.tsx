import React, { useState, useEffect } from 'react';
import {
  X,
  AlertTriangle,
  Radio,
  Send,
  CheckCircle2,
  Globe,
  Share2,
  Copy,
  FileCode,
  Sparkles,
  Check,
  MessageSquare,
  ShieldAlert,
  MapPin,
  Compass,
  Navigation,
  ExternalLink,
  ShieldCheck,
  Users,
  ChevronRight,
  Locate
} from 'lucide-react';
import { useLocale } from '../context/LocaleContext';
import { SupportedLocale } from '../locales/translations';
import {
  CAP_WARNING_TRAINING_DATASET,
  CapTrainingSample,
  generateCitizenSharePayload
} from '../data/capTrainingData';
import { SafeAreaService, SafeLocationCandidate } from '../services/safeArea';

interface BroadcastModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBroadcastSuccess: (alertData: any) => void;
}

export const BroadcastModal: React.FC<BroadcastModalProps> = ({
  isOpen,
  onClose,
  onBroadcastSuccess
}) => {
  const { locale: currentAppLocale, t, languages } = useLocale();
  const [selectedChannels, setSelectedChannels] = useState<{ [key: string]: boolean }>({
    cell_broadcast: true,
    sms_gateway: true,
    whatsapp_bot: true,
    sirens: true,
    tv_radio: false
  });

  const [activeTab, setActiveTab] = useState<'CONSOLE' | 'TRAINING_DATA' | 'XML_VIEW'>('CONSOLE');
  const [selectedSampleId, setSelectedSampleId] = useState<string>(CAP_WARNING_TRAINING_DATASET[0].id);
  const [broadcastLocale, setBroadcastLocale] = useState<SupportedLocale>(currentAppLocale);
  const [isBroadcasting, setIsBroadcasting] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [copiedType, setCopiedType] = useState<string | null>(null);

  // Safe Locations State
  const [safeLocations, setSafeLocations] = useState<SafeLocationCandidate[]>([]);
  const [isLoadingSafeLocations, setIsLoadingSafeLocations] = useState<boolean>(false);
  const [userCustomLocation, setUserCustomLocation] = useState<{ lat: number; lng: number; label: string } | null>(null);
  const [isLocatingUser, setIsLocatingUser] = useState<boolean>(false);

  useEffect(() => {
    setBroadcastLocale(currentAppLocale);
  }, [currentAppLocale]);

  const selectedSample: CapTrainingSample =
    CAP_WARNING_TRAINING_DATASET.find((s) => s.id === selectedSampleId) ||
    CAP_WARNING_TRAINING_DATASET[0];

  const currentTranslation =
    selectedSample.translations[broadcastLocale as keyof typeof selectedSample.translations] ||
    selectedSample.translations.en;

  // Compute origin coordinate (either custom user GPS or scenario center)
  const effectiveOrigin = userCustomLocation || {
    lng: selectedSample.targetRegion.centerCoordinates[0],
    lat: selectedSample.targetRegion.centerCoordinates[1],
    label: selectedSample.targetRegion.corridor
  };

  // Fetch safe locations near the user / incident origin
  useEffect(() => {
    let isMounted = true;
    async function loadSafeLocations() {
      setIsLoadingSafeLocations(true);
      try {
        const candidates = await SafeAreaService.identifySafeLocations({
          originLng: effectiveOrigin.lng,
          originLat: effectiveOrigin.lat,
          maxDistanceKm: 70.0,
          minSafetyScore: 40
        });
        if (isMounted) {
          setSafeLocations(candidates);
        }
      } catch (err) {
        console.error('Error fetching safe locations:', err);
      } finally {
        if (isMounted) {
          setIsLoadingSafeLocations(false);
        }
      }
    }

    if (isOpen) {
      loadSafeLocations();
    }

    return () => {
      isMounted = false;
    };
  }, [isOpen, selectedSampleId, userCustomLocation]);

  if (!isOpen) return null;

  const topSafestLocation = safeLocations[0];

  const toggleChannel = (key: string) => {
    setSelectedChannels((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleDetectLiveLocation = () => {
    if (!navigator.geolocation) {
      return;
    }
    setIsLocatingUser(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCustomLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: 'Your Live GPS Location'
        });
        setIsLocatingUser(false);
      },
      (err) => {
        console.warn('Geolocation failed or denied, using scenario epicenter', err);
        setIsLocatingUser(false);
      },
      { timeout: 8000 }
    );
  };

  const handleResetLocation = () => {
    setUserCustomLocation(null);
  };

  const handleSend = () => {
    setIsBroadcasting(true);
    setTimeout(() => {
      setIsBroadcasting(false);
      setIsSuccess(true);
      setTimeout(() => {
        onBroadcastSuccess({
          title: currentTranslation.headline,
          severity: selectedSample.severity.toUpperCase(),
          timestamp: 'Just now',
          confidence_pct: Math.round(selectedSample.triggerSensors.sarConfidencePct),
          nearestShelter: topSafestLocation?.name
        });
        setIsSuccess(false);
        onClose();
      }, 1200);
    }, 1000);
  };

  const handleCopy = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 2000);
    } catch (e) {
      console.error('Failed to copy', e);
    }
  };

  const handleNativeShare = async () => {
    const nearestShelterPayload = topSafestLocation
      ? {
          name: topSafestLocation.name,
          distanceKm: topSafestLocation.distanceKm,
          safetyScore: topSafestLocation.safetyScore,
          availableCapacity: topSafestLocation.availableCapacity,
          advisoryNotes: topSafestLocation.advisoryNotes
        }
      : undefined;

    const shareData = generateCitizenSharePayload(
      selectedSample,
      broadcastLocale as keyof typeof selectedSample.translations,
      nearestShelterPayload
    );

    if (navigator.share) {
      try {
        await navigator.share({
          title: shareData.title,
          text: shareData.text,
          url: shareData.url
        });
      } catch (err) {
        console.log('Share dismissed');
      }
    } else {
      handleCopy(shareData.text, 'share_all');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-sm select-none animate-in fade-in duration-200">
      <div className="bg-[#0d0d0d] border border-neutral-800 rounded-lg shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-3.5 sm:p-4 bg-red-950/40 border-b border-red-900/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-red-500/20 border border-red-500/40 rounded">
              <AlertTriangle className="w-4 h-4 text-red-500 animate-pulse" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider font-display">
                {t('broadcast.title', 'CAP 1.2 Warning & Citizen Safe Routing')}
              </h3>
              <p className="text-[10px] text-neutral-400 font-mono">
                Real-Time Citizen Guidance & Nearest Safe Shelter Discovery
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-white p-1 rounded transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="flex border-b border-neutral-800 bg-neutral-900/90 text-xs px-4">
          <button
            onClick={() => setActiveTab('CONSOLE')}
            className={`py-2.5 px-3 font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'CONSOLE'
                ? 'border-red-500 text-red-400 bg-red-500/5'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>Broadcast Console</span>
          </button>
          <button
            onClick={() => setActiveTab('TRAINING_DATA')}
            className={`py-2.5 px-3 font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'TRAINING_DATA'
                ? 'border-blue-500 text-blue-400 bg-blue-500/5'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>Training Data & Citizen Share</span>
            <span className="text-[9px] px-1 py-0.2 bg-blue-500/20 text-blue-300 rounded font-mono">
              {CAP_WARNING_TRAINING_DATASET.length} Scenarios
            </span>
          </button>
          <button
            onClick={() => setActiveTab('XML_VIEW')}
            className={`py-2.5 px-3 font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'XML_VIEW'
                ? 'border-purple-500 text-purple-400 bg-purple-500/5'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            <span>OASIS-CAP v1.2 XML</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1">
          {/* Scenario & Location Selector */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 bg-neutral-900/70 rounded border border-neutral-800">
            <div className="text-xs flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-neutral-400 uppercase font-semibold">
                  Disaster Sector & Origin Reference
                </span>
                {userCustomLocation ? (
                  <button
                    onClick={handleResetLocation}
                    className="text-[10px] text-amber-400 hover:underline font-mono"
                  >
                    Reset to Scenario Epicenter
                  </button>
                ) : (
                  <button
                    onClick={handleDetectLiveLocation}
                    disabled={isLocatingUser}
                    className="text-[10px] text-blue-400 hover:text-blue-300 flex items-center gap-1 font-mono transition-colors"
                  >
                    <Locate className="w-3 h-3" />
                    <span>{isLocatingUser ? 'Locating...' : 'Use My Live GPS'}</span>
                  </button>
                )}
              </div>
              <div className="relative">
                <select
                  value={selectedSampleId}
                  onChange={(e) => {
                    setSelectedSampleId(e.target.value);
                    setUserCustomLocation(null);
                  }}
                  className="w-full bg-neutral-950 border border-neutral-700 text-neutral-100 text-xs rounded px-2.5 py-1.5 focus:outline-none focus:border-red-500 font-medium"
                >
                  {CAP_WARNING_TRAINING_DATASET.map((s) => (
                    <option key={s.id} value={s.id}>
                      [{s.scenarioCode}] {s.targetRegion.corridor}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs pt-1 sm:pt-0 sm:border-l sm:border-neutral-800 sm:pl-3">
              <div>
                <span className="text-[10px] text-neutral-500 uppercase block">At Risk</span>
                <span className="font-mono font-bold text-red-400">
                  {selectedSample.targetRegion.populationAtRisk.toLocaleString()} Citizens
                </span>
              </div>
              <div className="border-l border-neutral-800 pl-3">
                <span className="text-[10px] text-neutral-500 uppercase block">SAR Confidence</span>
                <span className="font-mono font-bold text-blue-400">
                  {selectedSample.triggerSensors.sarConfidencePct}%
                </span>
              </div>
            </div>
          </div>

          {/* SAFEST LOCATION NEAR USER HIGHLIGHT CARD */}
          <div className="p-3.5 bg-gradient-to-r from-emerald-950/40 to-neutral-900 border border-emerald-800/60 rounded-lg space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1 bg-emerald-500/20 border border-emerald-500/40 rounded text-emerald-400">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">
                    Nearest Safest Refuge Identified
                  </span>
                  <p className="text-xs font-bold text-white">
                    {effectiveOrigin.label}
                  </p>
                </div>
              </div>

              {topSafestLocation && (
                <span className="px-2 py-0.5 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-mono text-xs font-bold rounded">
                  Safety: {topSafestLocation.safetyScore}/100 • {topSafestLocation.safetyGrade.replace('_', ' ')}
                </span>
              )}
            </div>

            {isLoadingSafeLocations ? (
              <div className="py-3 flex items-center justify-center gap-2 text-xs text-neutral-400 font-mono">
                <span className="w-3.5 h-3.5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin"></span>
                <span>Calculating topographical safety scores & nearest shelters...</span>
              </div>
            ) : topSafestLocation ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-xs">
                <div className="p-2.5 bg-neutral-950/80 rounded border border-neutral-800">
                  <span className="text-[10px] text-neutral-500 uppercase block font-semibold">Primary Safe Refuge</span>
                  <p className="font-bold text-white truncate mt-0.5">{topSafestLocation.name}</p>
                  <p className="text-[11px] text-emerald-400 mt-0.5 font-mono">
                    {topSafestLocation.distanceKm} km from position
                  </p>
                </div>

                <div className="p-2.5 bg-neutral-950/80 rounded border border-neutral-800">
                  <span className="text-[10px] text-neutral-500 uppercase block font-semibold">Capacity & Beds</span>
                  <p className="font-mono font-bold text-neutral-200 mt-0.5">
                    {topSafestLocation.availableCapacity} beds available
                  </p>
                  <p className="text-[11px] text-neutral-400">
                    Occupancy: {topSafestLocation.occupancyRatePct}% ({topSafestLocation.currentOccupancy}/{topSafestLocation.capacity})
                  </p>
                </div>

                <div className="p-2.5 bg-neutral-950/80 rounded border border-neutral-800">
                  <span className="text-[10px] text-neutral-500 uppercase block font-semibold">Evacuation Corridor</span>
                  <p className="font-bold text-emerald-300 mt-0.5 flex items-center gap-1 font-mono text-[11px]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{topSafestLocation.clearanceCorridorStatus.replace('_', ' ')}</span>
                  </p>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${topSafestLocation.coordinates[1]},${topSafestLocation.coordinates[0]}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] text-blue-400 hover:text-blue-300 flex items-center gap-1 mt-1 font-medium underline"
                  >
                    <span>Open Navigation Maps</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
              </div>
            ) : (
              <p className="text-xs text-neutral-400 italic">
                Scanning secondary safe high-ground staging zones...
              </p>
            )}
          </div>

          {/* TAB 1: CONSOLE */}
          {activeTab === 'CONSOLE' && (
            <>
              {/* Delivery Channels */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-neutral-300 uppercase tracking-wider">
                  {t('broadcast.channels', 'Emergency Broadcast Channels')}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  {[
                    { id: 'cell_broadcast', label: 'Cell Broadcast (Tower Siren)', desc: 'Instant popup siren' },
                    { id: 'sms_gateway', label: 'NDMA SMS Gateway', desc: 'Telecom circles NE1 & NE2' },
                    { id: 'whatsapp_bot', label: 'Citizen WhatsApp Push', desc: 'Direct safe route link' },
                    { id: 'sirens', label: 'Physical Corridor Sirens', desc: 'Sonapur & Imphal sirens' },
                    { id: 'tv_radio', label: 'AIR Radio & TV Crawl', desc: 'DD North East / All India Radio' }
                  ].map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => toggleChannel(ch.id)}
                      className={`p-2.5 rounded border text-left transition-all ${
                        selectedChannels[ch.id]
                          ? 'bg-blue-600/10 border-blue-500 text-blue-300 shadow-sm'
                          : 'bg-neutral-900 border-neutral-800 text-neutral-500'
                      }`}
                    >
                      <p className="font-bold text-xs">{ch.label}</p>
                      <p className="text-[10px] opacity-80 mt-0.5">{ch.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Language Switch & Message Content */}
              <div className="space-y-2">
                <div className="flex justify-between items-center flex-wrap gap-2">
                  <label className="text-xs font-bold text-neutral-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-blue-400" />
                    <span>CAP Multi-Lingual Payload</span>
                  </label>
                  <div className="flex flex-wrap gap-1 text-xs">
                    {languages.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => setBroadcastLocale(lang.code)}
                        className={`px-2 py-1 rounded font-medium text-[11px] transition-colors ${
                          broadcastLocale === lang.code
                            ? 'bg-blue-600 text-white font-bold'
                            : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-300'
                        }`}
                      >
                        <span>{lang.flag} </span>
                        <span>{lang.nativeName}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 bg-neutral-950 rounded border border-neutral-800 font-mono text-xs text-neutral-200 leading-relaxed shadow-inner">
                  <p className="text-red-400 font-bold mb-1.5">
                    {currentTranslation.headline}
                  </p>
                  <p className="text-neutral-300 mb-2">
                    {currentTranslation.description}
                  </p>
                  <div className="p-2 bg-neutral-900/80 rounded border border-neutral-800/80 text-emerald-300 text-[11px] space-y-1">
                    <p>
                      <span className="font-bold text-emerald-400">ACTION REQUIRED: </span>
                      {currentTranslation.instruction}
                    </p>
                    {topSafestLocation && (
                      <p className="text-neutral-300 pt-0.5 border-t border-neutral-800/80">
                        🛡️ <span className="font-semibold text-emerald-400">Nearest Safe Destination:</span> {topSafestLocation.name} ({topSafestLocation.distanceKm} km away)
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* TAB 2: TRAINING DATA & CITIZEN SHARE */}
          {activeTab === 'TRAINING_DATA' && (
            <div className="space-y-4 text-xs">
              {/* Model Quality & Fine-Tuning Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="p-2.5 bg-neutral-900 rounded border border-neutral-800">
                  <span className="text-[10px] text-neutral-500 uppercase block font-semibold">BLEU Translation Score</span>
                  <span className="text-sm font-mono font-bold text-blue-400">{selectedSample.trainingMetrics.bleuScore} / 1.0</span>
                </div>
                <div className="p-2.5 bg-neutral-900 rounded border border-neutral-800">
                  <span className="text-[10px] text-neutral-500 uppercase block font-semibold">Actionability Index</span>
                  <span className="text-sm font-mono font-bold text-emerald-400">{selectedSample.trainingMetrics.actionabilityScore} / 100</span>
                </div>
                <div className="p-2.5 bg-neutral-900 rounded border border-neutral-800">
                  <span className="text-[10px] text-neutral-500 uppercase block font-semibold">SMS Char Length</span>
                  <span className="text-sm font-mono font-bold text-purple-400">{selectedSample.trainingMetrics.smsCharCount} / 160</span>
                </div>
                <div className="p-2.5 bg-neutral-900 rounded border border-neutral-800">
                  <span className="text-[10px] text-neutral-500 uppercase block font-semibold">Readability Grade</span>
                  <span className="text-xs font-mono font-bold text-neutral-200">{selectedSample.trainingMetrics.readabilityGrade}</span>
                </div>
              </div>

              {/* Citizen Share Box (WhatsApp / SMS / Social) */}
              <div className="p-3.5 bg-neutral-900/90 rounded border border-neutral-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-white uppercase tracking-wider">
                    <Share2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Citizen Warning & Nearest Safe Shelter Message</span>
                  </div>
                  <button
                    onClick={handleNativeShare}
                    className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[11px] font-bold font-mono flex items-center gap-1 transition-colors shadow-sm"
                  >
                    <Share2 className="w-3 h-3" />
                    <span>Share With Citizens</span>
                  </button>
                </div>

                <div className="bg-neutral-950 p-3 rounded border border-neutral-800 font-mono text-[11px] text-neutral-300 whitespace-pre-line leading-relaxed shadow-inner">
                  {generateCitizenSharePayload(
                    selectedSample,
                    broadcastLocale as keyof typeof selectedSample.translations,
                    topSafestLocation
                      ? {
                          name: topSafestLocation.name,
                          distanceKm: topSafestLocation.distanceKm,
                          safetyScore: topSafestLocation.safetyScore,
                          availableCapacity: topSafestLocation.availableCapacity,
                          advisoryNotes: topSafestLocation.advisoryNotes
                        }
                      : undefined
                  ).whatsappMessage}
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    onClick={() => {
                      const text = generateCitizenSharePayload(
                        selectedSample,
                        broadcastLocale as keyof typeof selectedSample.translations,
                        topSafestLocation
                          ? {
                              name: topSafestLocation.name,
                              distanceKm: topSafestLocation.distanceKm,
                              safetyScore: topSafestLocation.safetyScore,
                              availableCapacity: topSafestLocation.availableCapacity
                            }
                          : undefined
                      ).whatsappMessage;
                      handleCopy(text, 'whatsapp');
                    }}
                    className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded text-[11px] font-mono flex items-center gap-1.5 transition-colors"
                  >
                    {copiedType === 'whatsapp' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <MessageSquare className="w-3.5 h-3.5" />}
                    <span>{copiedType === 'whatsapp' ? 'WhatsApp Text Copied!' : 'Copy WhatsApp Format'}</span>
                  </button>

                  <button
                    onClick={() => {
                      const text = generateCitizenSharePayload(
                        selectedSample,
                        broadcastLocale as keyof typeof selectedSample.translations,
                        topSafestLocation
                          ? {
                              name: topSafestLocation.name,
                              distanceKm: topSafestLocation.distanceKm,
                              safetyScore: topSafestLocation.safetyScore,
                              availableCapacity: topSafestLocation.availableCapacity
                            }
                          : undefined
                      ).smsMessage;
                      handleCopy(text, 'sms');
                    }}
                    className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded text-[11px] font-mono flex items-center gap-1.5 transition-colors"
                  >
                    {copiedType === 'sms' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedType === 'sms' ? 'SMS Copied!' : 'Copy 160-Char SMS'}</span>
                  </button>
                </div>
              </div>

              {/* Candidate Safe Locations Ranked List */}
              <div className="space-y-2">
                <span className="text-[10px] text-neutral-400 uppercase font-semibold block">
                  Ranked Safe Relocation Hubs ({safeLocations.length} Verified in Zone)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {safeLocations.slice(0, 4).map((loc) => (
                    <div
                      key={loc.id}
                      className="p-2.5 bg-neutral-950 rounded border border-neutral-800 flex justify-between items-start"
                    >
                      <div className="truncate mr-2">
                        <p className="font-bold text-white truncate text-xs">{loc.name}</p>
                        <p className="text-[10px] text-neutral-400 mt-0.5">
                          {loc.distanceKm} km away • {loc.elevationM}m ASL • {loc.availableCapacity} beds open
                        </p>
                      </div>
                      <span className="px-1.5 py-0.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-mono text-[10px] rounded shrink-0">
                        {loc.safetyScore} pts
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: OASIS-CAP XML */}
          {activeTab === 'XML_VIEW' && (
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-neutral-400 font-mono">
                  Standard: OASIS Common Alerting Protocol v1.2 (ITU-T Rec. X.1303)
                </span>
                <button
                  onClick={() => handleCopy(selectedSample.oasisCapXml, 'xml')}
                  className="px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded text-[11px] font-mono flex items-center gap-1 transition-colors"
                >
                  {copiedType === 'xml' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedType === 'xml' ? 'XML Copied!' : 'Copy XML'}</span>
                </button>
              </div>
              <pre className="p-3 bg-neutral-950 border border-neutral-800 rounded font-mono text-[11px] text-neutral-300 overflow-x-auto max-h-72 leading-relaxed">
                {selectedSample.oasisCapXml}
              </pre>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3.5 sm:p-4 bg-neutral-900 border-t border-neutral-800 flex flex-col sm:flex-row gap-2 justify-between items-center">
          <span className="text-[10px] sm:text-[11px] font-mono text-neutral-500 text-center sm:text-left">
            CAP v1.2 Standard • Digital Signature: NER-EOC-SHILLONG-KEY-88
          </span>

          <div className="flex gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={onClose}
              className="px-3.5 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-mono font-bold rounded uppercase transition-colors"
            >
              {t('common.cancel', 'Cancel')}
            </button>
            <button
              onClick={handleSend}
              disabled={isBroadcasting || isSuccess}
              className="px-5 py-2 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white text-xs font-mono font-bold rounded uppercase tracking-wider shadow-lg shadow-red-600/30 flex items-center justify-center gap-2 transition-all"
            >
              {isBroadcasting ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span>Transmitting...</span>
                </>
              ) : isSuccess ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{t('broadcast.status_sent', 'Broadcast Dispatched!')}</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>{t('broadcast.dispatch_btn', 'Authorize & Transmit')}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BroadcastModal;
