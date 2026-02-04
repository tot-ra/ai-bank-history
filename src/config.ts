export const config = {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  gocardless: {
    secretId: process.env.GOCARDLESS_SECRET_ID || '',
    secretKey: process.env.GOCARDLESS_SECRET_KEY || '',
    baseUrl: 'https://bankaccountdata.gocardless.com/api/v2',
  },
  redirectUrl: process.env.REDIRECT_URL || 'http://localhost:3000/callback',
};

export function validateConfig(): void {
  if (!config.gocardless.secretId || !config.gocardless.secretKey) {
    console.warn('⚠️  Warning: GoCardless credentials not configured. Set GOCARDLESS_SECRET_ID and GOCARDLESS_SECRET_KEY in .env');
  }
}
