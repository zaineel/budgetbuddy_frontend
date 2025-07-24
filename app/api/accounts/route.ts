import { NextRequest, NextResponse } from "next/server";
import { plaidClient } from "@/lib/plaid";
import type { PlaidAccount } from "../../types/plaid";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 }
      );
    }

    // Get user's Plaid items from database
    // const userItems = await getUserPlaidItems(userId);
    const userItems: { accessToken: string }[] = []; // Replace with actual database call

    const allAccounts: PlaidAccount[] = [];

    for (const item of userItems) {
      const response = await plaidClient.accountsGet({
        access_token: item.accessToken,
      });
      allAccounts.push(...response.data.accounts);
    }

    return NextResponse.json({ accounts: allAccounts });
  } catch (error) {
    console.error("Error fetching accounts:", error);
    return NextResponse.json(
      { error: "Failed to fetch accounts" },
      { status: 500 }
    );
  }
}
