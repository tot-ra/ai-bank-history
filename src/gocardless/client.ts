import axios, { AxiosInstance } from 'axios';
import { config } from '../config';
import { GoCardlessToken, Account, Balance, TransactionsResponse } from './types';

export class GoCardlessClient {
  private client: AxiosInstance;
  private token: GoCardlessToken | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: config.gocardless.baseUrl,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });
  }

  async authenticate(): Promise<GoCardlessToken> {
    const response = await this.client.post<GoCardlessToken>('/token/new/', {
      secret_id: config.gocardless.secretId,
      secret_key: config.gocardless.secretKey,
    });

    this.token = response.data;
    return this.token;
  }

  private async ensureAuthenticated(): Promise<void> {
    if (!this.token) {
      await this.authenticate();
    }
  }

  private getAuthHeaders() {
    return {
      Authorization: `Bearer ${this.token?.access}`,
    };
  }

  async getInstitutions(countryCode: string = 'EE'): Promise<Array<{id: string; name: string; bic: string}>> {
    await this.ensureAuthenticated();
    const response = await this.client.get(`/institutions/?country=${countryCode}`, {
      headers: this.getAuthHeaders(),
    });
    return response.data;
  }

  async createRequisition(
    institutionId: string,
    redirectUrl: string = config.redirectUrl
  ): Promise<{id: string; link: string}> {
    await this.ensureAuthenticated();
    
    // First create an end user agreement
    const agreementResponse = await this.client.post(
      '/agreements/enduser/',
      {
        institution_id: institutionId,
        max_historical_days: 90,
        access_valid_for_days: 90,
        access_scope: ['balances', 'details', 'transactions'],
      },
      { headers: this.getAuthHeaders() }
    );

    // Create requisition
    const requisitionResponse = await this.client.post(
      '/requisitions/',
      {
        institution_id: institutionId,
        redirect: redirectUrl,
        agreement: agreementResponse.data.id,
        user_language: 'EN',
      },
      { headers: this.getAuthHeaders() }
    );

    return {
      id: requisitionResponse.data.id,
      link: requisitionResponse.data.link,
    };
  }

  async getRequisition(requisitionId: string): Promise<{id: string; status: string; accounts: string[]}> {
    await this.ensureAuthenticated();
    const response = await this.client.get(`/requisitions/${requisitionId}/`, {
      headers: this.getAuthHeaders(),
    });
    return response.data;
  }

  async getAccounts(): Promise<Account[]> {
    await this.ensureAuthenticated();
    // Note: In real implementation, you'd store requisition IDs and get accounts from there
    // This is a simplified version
    const response = await this.client.get('/accounts/', {
      headers: this.getAuthHeaders(),
    });
    return response.data.results || [];
  }

  async getAccountDetails(accountId: string): Promise<Account> {
    await this.ensureAuthenticated();
    const response = await this.client.get(`/accounts/${accountId}/details/`, {
      headers: this.getAuthHeaders(),
    });
    return response.data.account;
  }

  async getAccountBalances(accountId: string): Promise<Balance[]> {
    await this.ensureAuthenticated();
    const response = await this.client.get(`/accounts/${accountId}/balances/`, {
      headers: this.getAuthHeaders(),
    });
    return response.data.balances || [];
  }

  async getAccountTransactions(
    accountId: string,
    dateFrom?: string,
    dateTo?: string
  ): Promise<TransactionsResponse> {
    await this.ensureAuthenticated();
    
    let url = `/accounts/${accountId}/transactions/`;
    const params: Record<string, string> = {};
    
    if (dateFrom) params.date_from = dateFrom;
    if (dateTo) params.date_to = dateTo;
    
    const response = await this.client.get(url, {
      headers: this.getAuthHeaders(),
      params,
    });
    
    return response.data;
  }
}

export const gocardlessClient = new GoCardlessClient();
