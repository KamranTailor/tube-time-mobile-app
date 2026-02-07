import AsyncStorage from '@react-native-async-storage/async-storage';

const SERVICE_SLUG = 'tube-time';

export const getValidAccessToken = async () => {
    const accessToken = await AsyncStorage.getItem('accessToken');
    const refreshToken = await AsyncStorage.getItem('refreshToken');
    
    // No access token at all → must refresh
    if ((!accessToken || isJwtExpired(accessToken)) && refreshToken) {
        console.log("Access token missing or expired, refreshing...");

        if (!refreshToken) {
            throw new Error('No refresh token available');
        }

        const res = await fetch(
            'https://api.kamrantailor.com/v1/auth/refresh',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    refreshToken,
                    serviceSlug: SERVICE_SLUG,
                }),
            }
        );

        const data = await res.json();

        if (!res.ok) {
            throw new Error('Failed to refresh token');
        }

        await AsyncStorage.setItem('accessToken', data.accessToken);

        return data.accessToken;
    }

    // Token is valid 👍
    return accessToken;
};

const isJwtExpired = (token) => {
    try {
        if (!token) return true;

        const payload = token.split('.')[1];

        // Convert base64url → base64
        const base64 = payload
            .replace(/-/g, '+')
            .replace(/_/g, '/')
            .padEnd(payload.length + (4 - payload.length % 4) % 4, '=');

        const decoded = JSON.parse(atob(base64));

        if (!decoded.exp) return true;

        const now = Math.floor(Date.now() / 1000);

        // optional 30s safety buffer
        return decoded.exp < now + 30;
    } catch (err) {
        console.log('JWT decode failed:', err);
        return true;
    }
};

