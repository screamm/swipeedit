import React, { useState } from 'react';
import {
  Instagram,
  Facebook,
  Twitter,
  Linkedin,
  Youtube,
  Plus,
  CheckCircle,
  AlertCircle,
  Settings,
  Unlink,
  Users,
  BarChart3
} from 'lucide-react';

interface SocialAccount {
  id: string;
  platform: 'instagram' | 'facebook' | 'twitter' | 'linkedin' | 'youtube' | 'tiktok';
  accountName: string;
  username: string;
  accountType: 'personal' | 'business' | 'creator';
  isConnected: boolean;
  followers?: number;
  profilePicture?: string;
  lastSync?: Date;
}

const SOCIAL_PLATFORMS = [
  {
    id: 'instagram',
    name: 'Instagram',
    icon: Instagram,
    color: 'bg-gradient-to-r from-purple-500 to-pink-500',
    authUrl: 'https://api.instagram.com/oauth/authorize',
    businessRequired: true
  },
  {
    id: 'facebook',
    name: 'Facebook',
    icon: Facebook,
    color: 'bg-blue-600',
    authUrl: 'https://www.facebook.com/v18.0/dialog/oauth',
    businessRequired: false
  },
  {
    id: 'twitter',
    name: 'Twitter',
    icon: Twitter,
    color: 'bg-sky-500',
    authUrl: 'https://api.twitter.com/2/oauth2/authorize',
    businessRequired: false
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    icon: Linkedin,
    color: 'bg-blue-700',
    authUrl: 'https://www.linkedin.com/oauth/v2/authorization',
    businessRequired: false
  },
  {
    id: 'youtube',
    name: 'YouTube',
    icon: Youtube,
    color: 'bg-red-600',
    authUrl: 'https://accounts.google.com/oauth2/v2/auth',
    businessRequired: false
  }
];

export const SocialAccountManager: React.FC = () => {
  const [connectedAccounts, setConnectedAccounts] = useState<SocialAccount[]>([
    // Mock connected Instagram Business account
    {
      id: 'ig-1',
      platform: 'instagram',
      accountName: 'Min Business',
      username: '@min_business',
      accountType: 'business',
      isConnected: true,
      followers: 12543,
      profilePicture: '/avatars/instagram-business.jpg',
      lastSync: new Date()
    }
  ]);

  const [showConnectModal, setShowConnectModal] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<typeof SOCIAL_PLATFORMS[0] | null>(null);

  const handleConnectAccount = (platformId: string) => {
    const platform = SOCIAL_PLATFORMS.find(p => p.id === platformId);
    if (platform) {
      setSelectedPlatform(platform);
      setShowConnectModal(true);
    }
  };

  const handleDisconnectAccount = (accountId: string) => {
    if (confirm('Är du säker på att du vill koppla från detta konto?')) {
      setConnectedAccounts(prev => prev.filter(acc => acc.id !== accountId));
    }
  };

  const simulateOAuthFlow = (platform: typeof SOCIAL_PLATFORMS[0]) => {
    // Simulate OAuth flow for demo purposes
    const newAccount: SocialAccount = {
      id: `${platform.id}-${Date.now()}`,
      platform: platform.id as any,
      accountName: `Test ${platform.name} Account`,
      username: `@test_${platform.id}`,
      accountType: platform.businessRequired ? 'business' : 'personal',
      isConnected: true,
      followers: Math.floor(Math.random() * 50000) + 1000,
      lastSync: new Date()
    };

    setConnectedAccounts(prev => [...prev, newAccount]);
    setShowConnectModal(false);
  };

  const getPlatformIcon = (platform: string) => {
    const platformData = SOCIAL_PLATFORMS.find(p => p.id === platform);
    if (!platformData) return null;

    const Icon = platformData.icon;
    return <Icon size={20} />;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold mb-2">Sociala medier-konton</h2>
        <p className="text-muted-foreground">
          Anslut dina sociala medier-konton för att kunna publicera direkt från SwipeEdit
        </p>
      </div>

      {/* Connected Accounts */}
      {connectedAccounts.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Anslutna konton</h3>
          <div className="grid gap-4">
            {connectedAccounts.map(account => (
              <ConnectedAccountCard
                key={account.id}
                account={account}
                onDisconnect={() => handleDisconnectAccount(account.id)}
                getPlatformIcon={getPlatformIcon}
              />
            ))}
          </div>
        </div>
      )}

      {/* Available Platforms */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Anslut nya konton</h3>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {SOCIAL_PLATFORMS.map(platform => {
            const isConnected = connectedAccounts.some(acc => acc.platform === platform.id);
            const Icon = platform.icon;

            return (
              <button
                key={platform.id}
                onClick={() => handleConnectAccount(platform.id)}
                disabled={isConnected}
                className={`p-4 rounded-lg border text-left transition-all ${
                  isConnected
                    ? 'bg-green-50 border-green-200 cursor-not-allowed'
                    : 'hover:border-primary hover:bg-accent cursor-pointer'
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className={`w-10 h-10 rounded-lg ${platform.color} flex items-center justify-center text-white`}>
                    <Icon size={20} />
                  </div>
                  <div>
                    <h4 className="font-medium">{platform.name}</h4>
                    {platform.businessRequired && (
                      <span className="text-xs text-orange-600">Business konto krävs</span>
                    )}
                  </div>
                </div>

                {isConnected ? (
                  <div className="flex items-center gap-2 text-green-600">
                    <CheckCircle size={16} />
                    <span className="text-sm">Ansluten</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Plus size={16} />
                    <span className="text-sm">Anslut konto</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Instagram Business Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="text-blue-600 mt-0.5" size={20} />
          <div>
            <h4 className="font-medium text-blue-900 mb-1">Instagram Business/Creator konto</h4>
            <p className="text-sm text-blue-700 mb-3">
              För att publicera till Instagram behöver du ett Business eller Creator konto.
              Personliga konton kan inte användas för automatisk publicering.
            </p>
            <a
              href="https://help.instagram.com/502981923235522"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-blue-600 hover:underline"
            >
              Läs mer om hur du konverterar till Business konto →
            </a>
          </div>
        </div>
      </div>

      {/* Connect Modal */}
      {showConnectModal && selectedPlatform && (
        <ConnectAccountModal
          platform={selectedPlatform}
          onClose={() => setShowConnectModal(false)}
          onConnect={() => simulateOAuthFlow(selectedPlatform)}
        />
      )}
    </div>
  );
};

const ConnectedAccountCard: React.FC<{
  account: SocialAccount;
  onDisconnect: () => void;
  getPlatformIcon: (platform: string) => React.ReactNode;
}> = ({ account, onDisconnect, getPlatformIcon }) => {
  const platform = SOCIAL_PLATFORMS.find(p => p.id === account.platform);

  return (
    <div className="flex items-center justify-between p-4 border rounded-lg bg-card">
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-lg ${platform?.color} flex items-center justify-center text-white`}>
          {getPlatformIcon(account.platform)}
        </div>

        <div>
          <h4 className="font-medium">{account.accountName}</h4>
          <p className="text-sm text-muted-foreground">{account.username}</p>
          <div className="flex items-center gap-4 mt-1">
            <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
              {account.accountType}
            </span>
            {account.followers && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Users size={12} />
                {account.followers.toLocaleString()}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1 text-green-600">
          <CheckCircle size={16} />
          <span className="text-sm">Ansluten</span>
        </div>

        <button
          onClick={onDisconnect}
          className="p-2 hover:bg-destructive/10 text-destructive rounded-lg transition-colors"
          title="Koppla från"
        >
          <Unlink size={16} />
        </button>
      </div>
    </div>
  );
};

const ConnectAccountModal: React.FC<{
  platform: typeof SOCIAL_PLATFORMS[0];
  onClose: () => void;
  onConnect: () => void;
}> = ({ platform, onClose, onConnect }) => {
  const Icon = platform.icon;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-background rounded-lg p-6 max-w-md w-full mx-4">
        <div className="flex items-center gap-3 mb-4">
          <div className={`w-12 h-12 rounded-lg ${platform.color} flex items-center justify-center text-white`}>
            <Icon size={24} />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Anslut {platform.name}</h3>
            <p className="text-sm text-muted-foreground">Auktorisera SwipeEdit att publicera åt dig</p>
          </div>
        </div>

        <div className="space-y-4 mb-6">
          <div className="bg-muted p-4 rounded-lg">
            <h4 className="font-medium mb-2">Vad kan SwipeEdit göra?</h4>
            <ul className="text-sm space-y-1 text-muted-foreground">
              <li>• Publicera inlägg åt dig</li>
              <li>• Schemalägga innehåll</li>
              <li>• Visa grundläggande statistik</li>
              <li>• Hantera dina mediabibliotek</li>
            </ul>
          </div>

          {platform.businessRequired && (
            <div className="bg-orange-50 border border-orange-200 p-4 rounded-lg">
              <p className="text-sm text-orange-800">
                <strong>OBS:</strong> Ett Business eller Creator konto krävs för {platform.name}
              </p>
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-border rounded-lg hover:bg-accent transition-colors"
          >
            Avbryt
          </button>
          <button
            onClick={onConnect}
            className={`flex-1 px-4 py-2 text-white rounded-lg transition-colors ${platform.color} hover:opacity-90`}
          >
            Anslut till {platform.name}
          </button>
        </div>
      </div>
    </div>
  );
};