import { Router } from 'express';
import { gocardlessClient } from '../gocardless/client';

const router = Router();

// Get list of supported institutions
router.get('/institutions', async (req, res) => {
  try {
    const country = (req.query.country as string) || 'EE';
    const institutions = await gocardlessClient.getInstitutions(country);
    res.json({ institutions });
  } catch (error) {
    console.error('Error fetching institutions:', error);
    res.status(500).json({ error: 'Failed to fetch institutions' });
  }
});

// Create requisition (start bank connection)
router.post('/connect', async (req, res) => {
  try {
    const { institutionId } = req.body;
    if (!institutionId) {
      return res.status(400).json({ error: 'institutionId is required' });
    }

    const requisition = await gocardlessClient.createRequisition(institutionId);
    res.json({
      requisitionId: requisition.id,
      link: requisition.link,
      message: 'Visit the link to authorize bank access',
    });
  } catch (error) {
    console.error('Error creating requisition:', error);
    res.status(500).json({ error: 'Failed to create requisition' });
  }
});

// Check requisition status
router.get('/requisition/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const requisition = await gocardlessClient.getRequisition(id);
    res.json(requisition);
  } catch (error) {
    console.error('Error fetching requisition:', error);
    res.status(500).json({ error: 'Failed to fetch requisition' });
  }
});

// Get accounts (after successful requisition)
router.get('/', async (req, res) => {
  try {
    const accounts = await gocardlessClient.getAccounts();
    res.json({ accounts });
  } catch (error) {
    console.error('Error fetching accounts:', error);
    res.status(500).json({ error: 'Failed to fetch accounts' });
  }
});

// Get account details
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const account = await gocardlessClient.getAccountDetails(id);
    res.json({ account });
  } catch (error) {
    console.error('Error fetching account details:', error);
    res.status(500).json({ error: 'Failed to fetch account details' });
  }
});

// Get account balances
router.get('/:id/balance', async (req, res) => {
  try {
    const { id } = req.params;
    const balances = await gocardlessClient.getAccountBalances(id);
    res.json({ balances });
  } catch (error) {
    console.error('Error fetching balances:', error);
    res.status(500).json({ error: 'Failed to fetch balances' });
  }
});

// Get account transactions
router.get('/:id/transactions', async (req, res) => {
  try {
    const { id } = req.params;
    const { dateFrom, dateTo } = req.query;
    
    const transactions = await gocardlessClient.getAccountTransactions(
      id,
      dateFrom as string,
      dateTo as string
    );
    
    res.json({ transactions });
  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

export default router;
