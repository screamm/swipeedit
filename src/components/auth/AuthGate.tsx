import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { LoginView } from './LoginView';
import { RegisterView } from './RegisterView';
import { Loader2 } from 'lucide-react';

interface AuthGateProps {
  children: React.ReactNode;
  onShowWelcome: () => void;
}

type AuthMode = 'welcome' | 'login' | 'register';

export const AuthGate: React.FC<AuthGateProps> = ({ children, onShowWelcome }) => {
  const { user, isLoading } = useAuth();
  const [authMode, setAuthMode] = useState<AuthMode>('welcome');

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin mx-auto mb-4" size={40} />
          <p className="text-muted-foreground">Laddar...</p>
        </div>
      </div>
    );
  }

  if (user) {
    return <>{children}</>;
  }

  if (authMode === 'welcome') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50">
        <div className="text-center max-w-2xl mx-auto px-8">
          <div className="w-24 h-24 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-3xl flex items-center justify-center text-white font-bold text-3xl mx-auto mb-8 shadow-lg">
            S
          </div>

          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Välkommen till SwipeEdit
          </h1>

          <p className="text-xl text-gray-600 mb-12 leading-relaxed">
            Skapa fantastiskt innehåll för sociala medier med vår kraftfulla designplattform.
            Redigera, schemalägg och publicera allt på ett ställe.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => setAuthMode('register')}
              className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-200 font-semibold text-lg shadow-lg hover:shadow-xl"
            >
              Kom igång gratis
            </button>

            <button
              onClick={() => setAuthMode('login')}
              className="px-8 py-4 border-2 border-gray-300 text-gray-700 rounded-xl hover:border-purple-500 hover:text-purple-600 transition-all duration-200 font-semibold text-lg"
            >
              Logga in
            </button>
          </div>

          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-6 shadow-sm">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold mb-2">Enkel design</h3>
              <p className="text-gray-600">Drag-and-drop editor med professionella templates</p>
            </div>

            <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-6 shadow-sm">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold mb-2">Smart schemaläggning</h3>
              <p className="text-gray-600">Publicera automatiskt till alla dina sociala kanaler</p>
            </div>

            <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-6 shadow-sm">
              <div className="w-12 h-12 bg-pink-100 rounded-xl flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold mb-2">Kraftfull analys</h3>
              <p className="text-gray-600">Följ prestanda och optimera ditt innehåll</p>
            </div>
          </div>

          <button
            onClick={onShowWelcome}
            className="mt-12 text-gray-500 hover:text-gray-700 transition-colors"
          >
            Fortsätt utan konto (begränsad funktionalitet)
          </button>
        </div>
      </div>
    );
  }

  if (authMode === 'login') {
    return (
      <LoginView
        onSwitchToRegister={() => setAuthMode('register')}
        onBack={() => setAuthMode('welcome')}
      />
    );
  }

  if (authMode === 'register') {
    return (
      <RegisterView
        onSwitchToLogin={() => setAuthMode('login')}
        onBack={() => setAuthMode('welcome')}
      />
    );
  }

  return null;
};