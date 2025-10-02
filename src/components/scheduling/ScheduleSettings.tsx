import React, { useState } from 'react';
import {
  Settings,
  Clock,
  Calendar,
  Globe,
  Users,
  TrendingUp,
  Bell,
  Repeat,
  Shield,
  Database,
  Zap,
  AlertTriangle,
  Info,
  Save,
  RotateCcw,
  Eye,
  EyeOff,
  Plus,
  X,
  ChevronDown,
  ChevronRight
} from 'lucide-react';

interface TimeSlot {
  hour: number;
  minute: number;
  enabled: boolean;
}

interface PlatformSettings {
  enabled: boolean;
  optimalTimes: TimeSlot[];
  timezone: string;
  autoPost: boolean;
  requireApproval: boolean;
  hashtagLimits: number;
}

interface ScheduleSettingsProps {
  onSave?: (settings: any) => void;
  onCancel?: () => void;
}

export const ScheduleSettings: React.FC<ScheduleSettingsProps> = ({ onSave, onCancel }) => {
  const [activeTab, setActiveTab] = useState<'timing' | 'platforms' | 'automation' | 'notifications'>('timing');

  const [globalSettings, setGlobalSettings] = useState({
    timezone: 'Europe/Stockholm',
    autoPublish: true,
    requireApproval: false,
    batchSize: 10,
    retryAttempts: 3,
    retryDelay: 5, // minutes
    respectRateLimits: true
  });

  const [platformSettings, setPlatformSettings] = useState<Record<string, PlatformSettings>>({
    instagram: {
      enabled: true,
      optimalTimes: [
        { hour: 9, minute: 0, enabled: true },
        { hour: 15, minute: 0, enabled: true },
        { hour: 19, minute: 0, enabled: true }
      ],
      timezone: 'Europe/Stockholm',
      autoPost: true,
      requireApproval: false,
      hashtagLimits: 30
    },
    facebook: {
      enabled: true,
      optimalTimes: [
        { hour: 10, minute: 0, enabled: true },
        { hour: 14, minute: 0, enabled: true },
        { hour: 20, minute: 0, enabled: true }
      ],
      timezone: 'Europe/Stockholm',
      autoPost: true,
      requireApproval: false,
      hashtagLimits: 0
    },
    twitter: {
      enabled: true,
      optimalTimes: [
        { hour: 8, minute: 0, enabled: true },
        { hour: 12, minute: 0, enabled: true },
        { hour: 17, minute: 0, enabled: true },
        { hour: 21, minute: 0, enabled: true }
      ],
      timezone: 'Europe/Stockholm',
      autoPost: false,
      requireApproval: true,
      hashtagLimits: 0
    },
    linkedin: {
      enabled: true,
      optimalTimes: [
        { hour: 8, minute: 0, enabled: true },
        { hour: 12, minute: 0, enabled: true },
        { hour: 17, minute: 0, enabled: true }
      ],
      timezone: 'Europe/Stockholm',
      autoPost: true,
      requireApproval: false,
      hashtagLimits: 0
    }
  });

  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    pushNotifications: false,
    publishSuccess: true,
    publishFailure: true,
    approvalRequired: true,
    weeklyReport: true,
    maintenanceAlerts: true
  });

  const [automationRules, setAutomationRules] = useState([
    {
      id: 'rule-1',
      name: 'Helgpublicering',
      description: 'Pausa automatisk publicering på helger',
      enabled: true,
      conditions: 'weekday = Saturday OR Sunday',
      actions: 'pause_publishing'
    },
    {
      id: 'rule-2',
      name: 'Hög engagement tid',
      description: 'Föreslå optimal tid baserat på historisk data',
      enabled: true,
      conditions: 'engagement_rate > 5%',
      actions: 'suggest_optimal_time'
    }
  ]);

  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['timing', 'platforms']));

  const toggleSection = (section: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(section)) {
        next.delete(section);
      } else {
        next.add(section);
      }
      return next;
    });
  };

  const updatePlatformSetting = (platform: string, key: keyof PlatformSettings, value: any) => {
    setPlatformSettings(prev => ({
      ...prev,
      [platform]: {
        ...prev[platform],
        [key]: value
      }
    }));
  };

  const addTimeSlot = (platform: string) => {
    setPlatformSettings(prev => ({
      ...prev,
      [platform]: {
        ...prev[platform],
        optimalTimes: [
          ...prev[platform].optimalTimes,
          { hour: 12, minute: 0, enabled: true }
        ]
      }
    }));
  };

  const removeTimeSlot = (platform: string, index: number) => {
    setPlatformSettings(prev => ({
      ...prev,
      [platform]: {
        ...prev[platform],
        optimalTimes: prev[platform].optimalTimes.filter((_, i) => i !== index)
      }
    }));
  };

  const formatTime = (hour: number, minute: number) => {
    return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
  };

  const getPlatformIcon = (platform: string) => {
    const iconMap: { [key: string]: string } = {
      instagram: '📸',
      facebook: '📘',
      twitter: '🐦',
      linkedin: '💼',
      tiktok: '🎵',
      youtube: '▶️'
    };
    return iconMap[platform] || '📱';
  };

  const tabs = [
    { id: 'timing', label: 'Tidsinställningar', icon: Clock },
    { id: 'platforms', label: 'Plattformar', icon: Globe },
    { id: 'automation', label: 'Automation', icon: Zap },
    { id: 'notifications', label: 'Notiser', icon: Bell }
  ];

  return (
    <div className="h-full bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <Settings size={28} className="text-blue-600" />
              Schemaläggningsinställningar
            </h1>
            <p className="text-gray-600 mt-1">Konfigurera automatisk publicering och optimala tider</p>
          </div>

          <div className="flex items-center gap-3">
            {onCancel && (
              <button
                onClick={onCancel}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Avbryt
              </button>
            )}
            <button
              onClick={() => onSave?.({})}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
            >
              <Save size={18} />
              Spara inställningar
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-6">
          <nav className="flex space-x-8">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 py-4 px-2 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon size={18} />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        {activeTab === 'timing' && (
          <div className="p-6">
            <div className="max-w-4xl mx-auto space-y-8">
              {/* Global Timing Settings */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Globala inställningar</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tidszon
                    </label>
                    <select
                      value={globalSettings.timezone}
                      onChange={(e) => setGlobalSettings(prev => ({ ...prev, timezone: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="Europe/Stockholm">Europa/Stockholm (CET/CEST)</option>
                      <option value="America/New_York">Amerika/New York (EST/EDT)</option>
                      <option value="America/Los_Angeles">Amerika/Los Angeles (PST/PDT)</option>
                      <option value="Asia/Tokyo">Asien/Tokyo (JST)</option>
                      <option value="UTC">UTC</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Återförsök vid fel
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        max="10"
                        value={globalSettings.retryAttempts}
                        onChange={(e) => setGlobalSettings(prev => ({ ...prev, retryAttempts: parseInt(e.target.value) }))}
                        className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <span className="text-sm text-gray-500">försök</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Fördröjning mellan försök
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        max="60"
                        value={globalSettings.retryDelay}
                        onChange={(e) => setGlobalSettings(prev => ({ ...prev, retryDelay: parseInt(e.target.value) }))}
                        className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <span className="text-sm text-gray-500">minuter</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Batch-storlek
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        max="50"
                        value={globalSettings.batchSize}
                        onChange={(e) => setGlobalSettings(prev => ({ ...prev, batchSize: parseInt(e.target.value) }))}
                        className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <span className="text-sm text-gray-500">inlägg samtidigt</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={globalSettings.autoPublish}
                      onChange={(e) => setGlobalSettings(prev => ({ ...prev, autoPublish: e.target.checked }))}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Aktivera automatisk publicering</span>
                  </label>

                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={globalSettings.requireApproval}
                      onChange={(e) => setGlobalSettings(prev => ({ ...prev, requireApproval: e.target.checked }))}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Kräv godkännande innan publicering</span>
                  </label>

                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={globalSettings.respectRateLimits}
                      onChange={(e) => setGlobalSettings(prev => ({ ...prev, respectRateLimits: e.target.checked }))}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Respektera API-begränsningar</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'platforms' && (
          <div className="p-6">
            <div className="max-w-4xl mx-auto space-y-6">
              {Object.entries(platformSettings).map(([platform, settings]) => (
                <div key={platform} className="bg-white rounded-lg border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{getPlatformIcon(platform)}</span>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 capitalize">{platform}</h3>
                        <p className="text-sm text-gray-500">Konfigurera inställningar för {platform}</p>
                      </div>
                    </div>

                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={settings.enabled}
                        onChange={(e) => updatePlatformSetting(platform, 'enabled', e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Aktiverad</span>
                    </label>
                  </div>

                  {settings.enabled && (
                    <div className="space-y-6">
                      {/* Optimal Times */}
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-gray-900">Optimala tider</h4>
                          <button
                            onClick={() => addTimeSlot(platform)}
                            className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-1"
                          >
                            <Plus size={14} />
                            Lägg till tid
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                          {settings.optimalTimes.map((timeSlot, index) => (
                            <div key={index} className="flex items-center gap-2 p-3 border border-gray-200 rounded-lg">
                              <input
                                type="checkbox"
                                checked={timeSlot.enabled}
                                onChange={(e) => {
                                  const newTimes = [...settings.optimalTimes];
                                  newTimes[index].enabled = e.target.checked;
                                  updatePlatformSetting(platform, 'optimalTimes', newTimes);
                                }}
                                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                              />

                              <div className="flex items-center gap-1">
                                <input
                                  type="number"
                                  min="0"
                                  max="23"
                                  value={timeSlot.hour}
                                  onChange={(e) => {
                                    const newTimes = [...settings.optimalTimes];
                                    newTimes[index].hour = parseInt(e.target.value);
                                    updatePlatformSetting(platform, 'optimalTimes', newTimes);
                                  }}
                                  className="w-12 px-1 py-1 text-sm border border-gray-300 rounded text-center"
                                />
                                <span>:</span>
                                <input
                                  type="number"
                                  min="0"
                                  max="59"
                                  step="5"
                                  value={timeSlot.minute}
                                  onChange={(e) => {
                                    const newTimes = [...settings.optimalTimes];
                                    newTimes[index].minute = parseInt(e.target.value);
                                    updatePlatformSetting(platform, 'optimalTimes', newTimes);
                                  }}
                                  className="w-12 px-1 py-1 text-sm border border-gray-300 rounded text-center"
                                />
                              </div>

                              <button
                                onClick={() => removeTimeSlot(platform, index)}
                                className="p-1 text-red-600 hover:bg-red-50 rounded"
                              >
                                <X size={14} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Platform specific settings */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                          <label className="flex items-center">
                            <input
                              type="checkbox"
                              checked={settings.autoPost}
                              onChange={(e) => updatePlatformSetting(platform, 'autoPost', e.target.checked)}
                              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="ml-2 text-sm text-gray-700">Automatisk publicering</span>
                          </label>

                          <label className="flex items-center">
                            <input
                              type="checkbox"
                              checked={settings.requireApproval}
                              onChange={(e) => updatePlatformSetting(platform, 'requireApproval', e.target.checked)}
                              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="ml-2 text-sm text-gray-700">Kräv godkännande</span>
                          </label>
                        </div>

                        {settings.hashtagLimits > 0 && (
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Max antal hashtags
                            </label>
                            <input
                              type="number"
                              min="0"
                              max={settings.hashtagLimits}
                              value={settings.hashtagLimits}
                              onChange={(e) => updatePlatformSetting(platform, 'hashtagLimits', parseInt(e.target.value))}
                              className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'automation' && (
          <div className="p-6">
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Automationsregler</h2>

                <div className="space-y-4">
                  {automationRules.map(rule => (
                    <div key={rule.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <input
                              type="checkbox"
                              checked={rule.enabled}
                              onChange={(e) => {
                                setAutomationRules(prev => prev.map(r =>
                                  r.id === rule.id ? { ...r, enabled: e.target.checked } : r
                                ));
                              }}
                              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <h4 className="font-medium text-gray-900">{rule.name}</h4>
                          </div>
                          <p className="text-sm text-gray-600 mb-3">{rule.description}</p>

                          <div className="text-xs text-gray-500 space-y-1">
                            <div><strong>Villkor:</strong> {rule.conditions}</div>
                            <div><strong>Åtgärd:</strong> {rule.actions}</div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 ml-4">
                          <button className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg">
                            <Settings size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  <button className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-gray-400 hover:text-gray-700 flex items-center justify-center gap-2">
                    <Plus size={18} />
                    Lägg till ny regel
                  </button>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Info size={20} className="text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-blue-900 mb-1">Om automationsregler</h4>
                    <p className="text-sm text-blue-800">
                      Automationsregler låter dig definiera villkor som automatiskt utlöser åtgärder.
                      Till exempel kan du pausa publicering under helger eller föreslå bättre tider baserat på engagement.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="p-6">
            <div className="max-w-2xl mx-auto">
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-6">Notifieringsinställningar</h2>

                <div className="space-y-6">
                  <div>
                    <h3 className="font-medium text-gray-900 mb-4">Leveransmetoder</h3>
                    <div className="space-y-3">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={notificationSettings.emailNotifications}
                          onChange={(e) => setNotificationSettings(prev => ({ ...prev, emailNotifications: e.target.checked }))}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">E-postnotiser</span>
                      </label>

                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={notificationSettings.pushNotifications}
                          onChange={(e) => setNotificationSettings(prev => ({ ...prev, pushNotifications: e.target.checked }))}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">Push-notiser i webbläsaren</span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-medium text-gray-900 mb-4">Händelser</h3>
                    <div className="space-y-3">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={notificationSettings.publishSuccess}
                          onChange={(e) => setNotificationSettings(prev => ({ ...prev, publishSuccess: e.target.checked }))}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">Lyckad publicering</span>
                      </label>

                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={notificationSettings.publishFailure}
                          onChange={(e) => setNotificationSettings(prev => ({ ...prev, publishFailure: e.target.checked }))}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">Misslyckad publicering</span>
                      </label>

                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={notificationSettings.approvalRequired}
                          onChange={(e) => setNotificationSettings(prev => ({ ...prev, approvalRequired: e.target.checked }))}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">Godkännande krävs</span>
                      </label>

                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={notificationSettings.weeklyReport}
                          onChange={(e) => setNotificationSettings(prev => ({ ...prev, weeklyReport: e.target.checked }))}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">Veckorapport</span>
                      </label>

                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={notificationSettings.maintenanceAlerts}
                          onChange={(e) => setNotificationSettings(prev => ({ ...prev, maintenanceAlerts: e.target.checked }))}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">Underhållsvarningar</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};