export interface PlaidAccount {
  account_id: string;
  balances: {
    available: number | null;
    current: number | null;
    iso_currency_code: string | null; // This can be null
    unofficial_currency_code: string | null;
  };
  name: string;
  official_name: string | null;
  type: string;
  subtype: string | null; // This can also be null
}

export interface PlaidTransaction {
  transaction_id: string;
  account_id: string;
  amount: number;
  date: string;
  name: string;
  category: string[] | null;
  category_id: string | null;
  merchant_name: string | null;
  iso_currency_code: string | null;
  unofficial_currency_code: string | null;
}

export interface PlaidLinkSuccess {
  public_token: string;
  metadata: {
    institution: {
      name: string;
      institution_id: string;
    };
    accounts: Array<{
      id: string;
      name: string;
      type: string;
      subtype: string | null;
    }>;
  };
}

export interface PlaidItem {
  id: string;
  userId: string;
  accessToken: string;
  itemId: string;
  institutionName: string;
  createdAt: Date;
}

// Add these additional types for better type safety
export interface CreateLinkTokenRequest {
  userId: string;
}

export interface ExchangeTokenRequest {
  public_token: string;
  userId: string;
  institutionName?: string;
}

export interface TransactionsResponse {
  transactions: PlaidTransaction[];
  total_transactions: number;
}

export interface AccountsResponse {
  accounts: PlaidAccount[];
}
