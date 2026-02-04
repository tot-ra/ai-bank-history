import express from 'express';
import dotenv from 'dotenv';
import { config, validateConfig } from './config';
import healthRouter from './routes/health';
import accountsRouter from './routes/accounts';

dotenv.config();

const app = express();
app.use(express.json());

// Validate configuration
validateConfig();

// Routes
app.use('/health', healthRouter);
app.use('/accounts', accountsRouter);

// OAuth callback handler
app.get('/callback', (req, res) => {
  const { ref } = req.query;
  if (ref) {
    res.json({
      message: 'Authorization successful!',
      requisitionId: ref,
      nextSteps: [
        'Use GET /accounts/requisition/:id to check status',
        'Once status is "LN", accounts will be available',
      ],
    });
  } else {
    res.json({ message: 'Callback received' });
  }
});

// Error handler
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(config.port, () => {
  console.log(`🏦 Bank Reader API running on port ${config.port}`);
  console.log(`📚 API Documentation:`);
  console.log(`   GET  /health              - Health check`);
  console.log(`   GET  /accounts/institutions?country=EE - List banks`);
  console.log(`   POST /accounts/connect    - Start bank connection`);
  console.log(`   GET  /accounts/requisition/:id - Check connection status`);
  console.log(`   GET  /accounts            - List accounts`);
  console.log(`   GET  /accounts/:id        - Account details`);
  console.log(`   GET  /accounts/:id/balance - Account balance`);
  console.log(`   GET  /accounts/:id/transactions?dateFrom=2024-01-01&dateTo=2024-12-31 - Transactions`);
});
