import { describe, expect, it, jest, beforeEach, afterEach } from '@jest/globals';

jest.mock('axios', () => ({
  __esModule: true,
  default: {
    create: jest.fn(() => ({
      interceptors: { request: { use: jest.fn() }, response: { use: jest.fn() } },
    })),
    CancelToken: jest.fn(),
  },
}));
jest.mock('axios-auth-refresh', () => ({ __esModule: true, default: jest.fn() }));
jest.mock('../Abstract/BaseRoute', () => ({
  __esModule: true, default: { __createRequestURL: () => '/index.php?option=token&api=oauth2' },
}));
jest.mock('../Utils/Storage', () => ({ Storage: { getItem: jest.fn() } }));
jest.mock('../Authentication/Authentication', () => ({
  AesirxAuthenticationApiService: jest.fn(() => ({ refreshToken: jest.fn() })),
}));

import createAuthRefreshInterceptor from 'axios-auth-refresh';
import { AesirxAuthenticationApiService } from '../Authentication/Authentication';
import './Instance';
import './IntanceWebServiceApi';

const registrations = (createAuthRefreshInterceptor as jest.Mock).mock.calls;
const originalRefreshToken = process.env.refreshToken;
beforeEach(() => { delete process.env.refreshToken; });
afterEach(() => {
  if (originalRefreshToken === undefined) delete process.env.refreshToken;
  else process.env.refreshToken = originalRefreshToken;
  jest.mocked(AesirxAuthenticationApiService).mockClear();
});

describe('API refresh interceptors', () => {
  it('never refreshes a permission-denied response', () => {
    expect(registrations).toHaveLength(2);
    for (const registration of registrations) {
      expect(registration[2]).toEqual({ statusCodes: [401], pauseInstanceWhileRefreshing: true });
    }
  });

  it('rejects the original failure without logging out or requesting a refresh when no refresh token exists', async () => {
    const failure = { response: { status: 401 } };
    const refresh = registrations[0][1] as (failure: unknown) => Promise<unknown>;
    await expect(refresh(failure)).rejects.toBe(failure);
    expect(AesirxAuthenticationApiService).not.toHaveBeenCalled();
  });

  it('returns the refresh Promise to both interceptors', async () => {
    process.env.refreshToken = 'test-refresh-token';
    const result = Promise.resolve({ access_token: 'new-token' });
    const refreshRequest = jest.fn(() => result);
    jest.mocked(AesirxAuthenticationApiService).mockImplementation(() => ({
      refreshToken: refreshRequest,
    }) as any);
    for (const registration of registrations) {
      const refresh = registration[1] as (failure: unknown) => Promise<unknown>;
      expect(refresh({ response: { status: 401 } })).toBe(result);
    }
    expect(refreshRequest).toHaveBeenCalledTimes(2);
    await result;
  });
});
