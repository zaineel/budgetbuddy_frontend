import { NextRequest, NextResponse } from "next/server";
import { plaidClient } from "@/lib/plaid";
import { TransactionsGetRequest } from "plaid";
// Import your database functions
// import { getUserPlaidItems } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const startDate = searchParams.get("startDate") || "2024-01-01";
    const endDate = searchParams.get("endDate") || "2024-12-31";

    if (!userId) {
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 }
      );
    }

    // Get user's Plaid items from database
    // const userItems = await getUserPlaidItems(userId);

    // For demo purposes, assuming you have the access tokens
    const userItems: { accessToken: string }[] = []; // Replace with actual database call

    const allTransactions = [];

    for (const item of userItems) {
      const transactionsRequest: TransactionsGetRequest = {
        access_token: item.accessToken,
        start_date: startDate,
        end_date: endDate,
        options: {
          count: 500,
          offset: 0,
        },
      };

      const response = await plaidClient.transactionsGet(transactionsRequest);
      allTransactions.push(...response.data.transactions);
    }

    return NextResponse.json({
      transactions: allTransactions,
      total_transactions: allTransactions.length,
    });
  } catch (error) {
    console.error("Error fetching transactions:", error);
    return NextResponse.json(
      { error: "Failed to fetch transactions" },
      { status: 500 }
    );
  }
}
