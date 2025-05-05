export const backendConfig = {
    backendUrl: process.env.EXPO_PUBLIC_BACKEND_URL || 'http://192.168.1.107:3500/api/v1',
    threeDModelUrl: process.env.EXPO_PUBLIC_3D_MODEL_URL || 'http://192.168.1.107:3000',
    wsUrl: process.env.EXPO_PUBLIC_WS_URL || 'http://192.168.1.107:3500'
}  