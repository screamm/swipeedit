import React, { useState, useEffect } from 'react';
import {
  Settings,
  User,
  Bell,
  Shield,
  Palette,
  Globe,
  Save,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { SocialAccountManager } from '../social/SocialAccountManager';

interface SettingsTab {
  id: string;
  label: string;
  icon: React.FC<any>;
}

const tabs: SettingsTab[] = [
  { id: 'profile', label: 'Profil', icon: User },
  { id: 'social', label: 'Sociala konton', icon: Globe },
  { id: 'notifications', label: 'Notifikationer', icon: Bell },
  { id: 'appearance', label: 'Utseende', icon: Palette },
  { id: 'privacy', label: 'Integritet', icon: Shield },
];

export const SettingsView: React.FC = () => {
  const [activeTab, setActiveTab] = useState('social');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');

  const [profileSettings, setProfileSettings] = useState({
    name: 'John Doe',
    email: 'john@example.com',
    avatar: '',
  });

  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    scheduleReminders: true,
    postPublished: true,
    postFailed: true,
  });

  const [appearanceSettings, setAppearanceSettings] = useState({
    theme: 'light',
    language: 'sv',
    sidebarOpen: true,
    autoSave: true,
  });

  const [privacySettings, setPrivacySettings] = useState({
    defaultPrivacy: 'public',
    analyticsEnabled: true,
    dataSharingEnabled: false,
  });

  const handleSave = async () => {
    setSaveStatus('saving');

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (error) {
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-2">Profilinställningar</h2>
              <p className="text-muted-foreground">Hantera ditt konto och personliga information</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Profilbild</label>
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-full bg-primary text-white flex items-center justify-center text-2xl font-bold">
                    {profileSettings.name.charAt(0)}
                  </div>
                  <button className="px-4 py-2 border rounded-lg hover:bg-accent">
                    Ladda upp ny bild
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Namn</label>
                <input
                  type="text"
                  value={profileSettings.name}
                  onChange={(e) => setProfileSettings({ ...profileSettings, name: e.target.value })}
                  className="w-full p-2 border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">E-post</label>
                <input
                  type="email"
                  value={profileSettings.email}
                  onChange={(e) => setProfileSettings({ ...profileSettings, email: e.target.value })}
                  className="w-full p-2 border rounded-lg"
                />
              </div>

              <button
                onClick={handleSave}
                disabled={saveStatus === 'saving'}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2"
              >
                <Save size={18} />
                {saveStatus === 'saving' ? 'Sparar...' : 'Spara ändringar'}
              </button>
            </div>
          </div>
        );

      case 'social':
        return (
          <div className="space-y-6">
            <SocialAccountManager />
          </div>
        );

      case 'notifications':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-2">Notifikationsinställningar</h2>
              <p className="text-muted-foreground">Välj hur och när du vill få notifikationer</p>
            </div>

            <div className="space-y-4">
              {Object.entries(notificationSettings).map(([key, value]) => (
                <label key={key} className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent cursor-pointer">
                  <span className="font-medium">
                    {key === 'emailNotifications' && 'E-postnotifikationer'}
                    {key === 'pushNotifications' && 'Push-notifikationer'}
                    {key === 'scheduleReminders' && 'Påminnelser om schemaläggning'}
                    {key === 'postPublished' && 'När inlägg publiceras'}
                    {key === 'postFailed' && 'När publicering misslyckas'}
                  </span>
                  <input
                    type="checkbox"
                    checked={value}
                    onChange={(e) => setNotificationSettings({
                      ...notificationSettings,
                      [key]: e.target.checked
                    })}
                    className="w-5 h-5"
                  />
                </label>
              ))}

              <button
                onClick={handleSave}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 flex items-center gap-2"
              >
                <Save size={18} />
                Spara ändringar
              </button>
            </div>
          </div>
        );

      case 'appearance':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-2">Utseende</h2>
              <p className="text-muted-foreground">Anpassa hur SwipeEdit ser ut</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Tema</label>
                <select
                  value={appearanceSettings.theme}
                  onChange={(e) => setAppearanceSettings({ ...appearanceSettings, theme: e.target.value })}
                  className="w-full p-2 border rounded-lg"
                >
                  <option value="light">Ljust</option>
                  <option value="dark">Mörkt</option>
                  <option value="auto">Automatiskt</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Språk</label>
                <select
                  value={appearanceSettings.language}
                  onChange={(e) => setAppearanceSettings({ ...appearanceSettings, language: e.target.value })}
                  className="w-full p-2 border rounded-lg"
                >
                  <option value="sv">Svenska</option>
                  <option value="en">English</option>
                </select>
              </div>

              <label className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent cursor-pointer">
                <span className="font-medium">Automatisk sparning</span>
                <input
                  type="checkbox"
                  checked={appearanceSettings.autoSave}
                  onChange={(e) => setAppearanceSettings({ ...appearanceSettings, autoSave: e.target.checked })}
                  className="w-5 h-5"
                />
              </label>

              <button
                onClick={handleSave}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 flex items-center gap-2"
              >
                <Save size={18} />
                Spara ändringar
              </button>
            </div>
          </div>
        );

      case 'privacy':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-2">Integritet & Säkerhet</h2>
              <p className="text-muted-foreground">Hantera dina integritetsinställningar</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Standard synlighet för inlägg</label>
                <select
                  value={privacySettings.defaultPrivacy}
                  onChange={(e) => setPrivacySettings({ ...privacySettings, defaultPrivacy: e.target.value })}
                  className="w-full p-2 border rounded-lg"
                >
                  <option value="public">Offentlig</option>
                  <option value="private">Privat</option>
                  <option value="followers">Endast följare</option>
                </select>
              </div>

              <label className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent cursor-pointer">
                <div>
                  <div className="font-medium">Analysdata</div>
                  <div className="text-sm text-muted-foreground">Hjälp oss förbättra SwipeEdit</div>
                </div>
                <input
                  type="checkbox"
                  checked={privacySettings.analyticsEnabled}
                  onChange={(e) => setPrivacySettings({ ...privacySettings, analyticsEnabled: e.target.checked })}
                  className="w-5 h-5"
                />
              </label>

              <label className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent cursor-pointer">
                <div>
                  <div className="font-medium">Datadelning med tredje part</div>
                  <div className="text-sm text-muted-foreground">Dela data med partners</div>
                </div>
                <input
                  type="checkbox"
                  checked={privacySettings.dataSharingEnabled}
                  onChange={(e) => setPrivacySettings({ ...privacySettings, dataSharingEnabled: e.target.checked })}
                  className="w-5 h-5"
                />
              </label>

              <button
                onClick={handleSave}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 flex items-center gap-2"
              >
                <Save size={18} />
                Spara ändringar
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  // Check for OAuth callback status
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const socialStatus = params.get('social');
    const platform = params.get('platform');

    if (socialStatus && platform) {
      if (socialStatus === 'connected') {
        // Show success message
        console.log(`Successfully connected ${platform}`);
      } else if (socialStatus === 'error') {
        // Show error message
        console.error(`Failed to connect ${platform}`);
      }
    }
  }, []);

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Settings size={32} className="text-primary" />
            <h1 className="text-3xl font-bold">Inställningar</h1>
          </div>
          <p className="text-muted-foreground">Hantera ditt konto och preferenser</p>
        </div>

        {/* Save status notification */}
        {saveStatus !== 'idle' && (
          <div className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${
            saveStatus === 'success' ? 'bg-green-50 text-green-700' :
            saveStatus === 'error' ? 'bg-red-50 text-red-700' :
            'bg-blue-50 text-blue-700'
          }`}>
            {saveStatus === 'success' && <CheckCircle size={20} />}
            {saveStatus === 'error' && <AlertCircle size={20} />}
            <span className="font-medium">
              {saveStatus === 'saving' && 'Sparar ändringar...'}
              {saveStatus === 'success' && 'Ändringar sparade!'}
              {saveStatus === 'error' && 'Kunde inte spara ändringar'}
            </span>
          </div>
        )}

        <div className="flex gap-6">
          {/* Sidebar tabs */}
          <div className="w-64 bg-white rounded-lg border p-2 h-fit">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                    activeTab === tab.id
                      ? 'bg-primary text-white'
                      : 'hover:bg-accent'
                  }`}
                >
                  <Icon size={20} />
                  <span className="font-medium">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Content */}
          <div className="flex-1 bg-white rounded-lg border p-6">
            {renderTabContent()}
          </div>
        </div>
      </div>
    </div>
  );
};