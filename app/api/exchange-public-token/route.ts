import { NextRequest, NextResponse } from "next/server";
import { plaidClient } from "@/lib/plaid";
import { ItemPublicTokenExchangeRequest } from "plaid";
// Import your database functions
// import { saveUserPlaidItem } from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    const { public_token, userId, institutionName } = await request.json();

    if (!public_token || !userId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Exchange public token for access token
    const exchangeRequest: ItemPublicTokenExchangeRequest = {
      public_token,
    };

    const exchangeResponse = await plaidClient.itemPublicTokenExchange(
      exchangeRequest
    );
    const { access_token, item_id } = exchangeResponse.data;

    // Get account information
    const accountsResponse = await plaidClient.accountsGet({
      access_token,
    });

    // Save to your database
    const plaidItem = {
      userId,
      accessToken: access_token, // Remember to encrypt this!
      itemId: item_id,
      institutionName: institutionName || "Unknown",
      accounts: accountsResponse.data.accounts,
    };

    //await saveUserPlaidItem(plaidItem);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error exchanging public token:", error);
    return NextResponse.json(
      { error: "Failed to exchange token" },
      { status: 500 }
    );
  }
}
