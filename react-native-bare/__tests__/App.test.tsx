import React from 'react';
import ReactTestRenderer from 'react-test-renderer';

// The real provider renders nothing until the native side reports the insets.
jest.mock(
  'react-native-safe-area-context',
  () => {
    const { View } = jest.requireActual('react-native');
    return {
      SafeAreaProvider: View,
      SafeAreaView: View,
      useSafeAreaInsets: () => ({ bottom: 0, left: 0, right: 0, top: 0 }),
    };
  },
);

jest.mock('react-native-config', () => ({
  __esModule: true,
  default: {
    BACKEND_URL: 'https://demo.example.com',
    CLIENT_ID: 'demo-client',
    KRD_ENVIRONMENT: 'development',
    REDIRECT_URI: 'https://demo.example.com/callback',
  },
}));

jest.mock('krdpass-auth-react-native', () => ({
  __esModule: true,
  KrdpassScopes: {
    citizen_identity: 'citizen_identity',
    offline_access: 'offline_access',
    openid: 'openid',
    profile: 'profile',
  },
  authenticate: jest.fn(),
  generatePkcePair: jest.fn(),
  generateState: jest.fn(),
  getUserInfo: jest.fn(),
  initialize: jest.fn(),
  isAuthResultError: jest.fn(),
  refreshTokens: jest.fn(),
  revokeToken: jest.fn(),
  signIn: jest.fn(),
  verifyToken: jest.fn(),
}));

jest.mock('../services/AuthBackendService', () => ({
  AuthBackendService: {
    exchangeToken: jest.fn(),
    getRequestUri: jest.fn(),
    refreshToken: jest.fn(),
    revokeToken: jest.fn(),
  },
}));

import App from '../App';
import { LandingScreen } from '../components/LandingScreen';
import { LoggedInDashboard } from '../components/LoggedInDashboard';
import { AuthBackendService } from '../services/AuthBackendService';

const { authenticate, generatePkcePair, generateState, initialize } = jest.requireMock('krdpass-auth-react-native') as {
  authenticate: jest.Mock;
  generatePkcePair: jest.Mock;
  generateState: jest.Mock;
  initialize: jest.Mock;
};

test('initializes the SDK from shared public configuration and renders', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });

  expect(initialize).toHaveBeenCalledWith({
    clientId: 'demo-client',
    environment: 'development',
    redirectUri: 'https://demo.example.com/callback',
  });
});

test('a refresh that finishes after sign-out does not sign the user back in', async () => {
  const backend = jest.mocked(AuthBackendService);
  const tokenSet = (name: string) =>
    ({
      accessToken: `${name}-access`,
      isExpired: () => false,
      refreshToken: `${name}-refresh`,
    }) as unknown as Awaited<ReturnType<typeof backend.refreshToken>>;

  generatePkcePair.mockResolvedValue({ codeChallenge: 'c', codeVerifier: 'v' });
  generateState.mockReturnValue('state');
  authenticate.mockResolvedValue({ code: 'code' });
  backend.getRequestUri.mockResolvedValue({ requestUri: 'urn:request' });
  backend.exchangeToken.mockResolvedValue(tokenSet('first'));
  backend.revokeToken.mockResolvedValue(undefined);
  let finishRefresh!: (tokens: ReturnType<typeof tokenSet>) => void;
  backend.refreshToken.mockReturnValue(
    new Promise(resolve => {
      finishRefresh = resolve;
    }),
  );

  let app!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    app = ReactTestRenderer.create(<App />);
  });
  await ReactTestRenderer.act(() =>
    app.root.findByType(LandingScreen).props.onSignIn(),
  );
  const dashboard = app.root.findByType(LoggedInDashboard);
  await ReactTestRenderer.act(async () => {
    dashboard.props.onRefreshToken();
    dashboard.props.onLogout();
  });
  await ReactTestRenderer.act(async () => finishRefresh(tokenSet('second')));

  expect(app.root.findAllByType(LoggedInDashboard)).toHaveLength(0);
  expect(backend.revokeToken.mock.calls.map(([call]) => call.token)).toEqual([
    'first-refresh',
    'first-access',
    'second-refresh',
    'second-access',
  ]);
});
