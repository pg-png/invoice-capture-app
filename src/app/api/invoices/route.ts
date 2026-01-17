import { NextResponse } from "next/server";

const NOTION_API_KEY = process.env.NOTION_API_KEY;
const NOTION_DATABASE_ID = "79a69f0d107b4f94a5abc652417705ac";

export async function GET() {
  if (!NOTION_API_KEY) {
    return NextResponse.json(
      { error: "Notion API key not configured" },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(
      `https://api.notion.com/v1/databases/${NOTION_DATABASE_ID}/query`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${NOTION_API_KEY}`,
          "Notion-Version": "2022-06-28",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sorts: [
            {
              property: "Invoice Date",
              direction: "descending",
            },
          ],
          page_size: 100,
        }),
        next: { revalidate: 60 }, // Cache for 60 seconds
      }
    );

    if (!response.ok) {
      const error = await response.json();
      console.error("Notion API error:", error);
      return NextResponse.json(
        { error: "Failed to fetch from Notion" },
        { status: response.status }
      );
    }

    const data = await response.json();

    // Transform Notion data to our invoice format
    const invoices = data.results.map((page: any) => {
      const props = page.properties;

      return {
        id: page.id,
        invoice_number: props["Invoice Number"]?.title?.[0]?.plain_text || "",
        supplier: props["Supplier"]?.select?.name || "",
        restaurant: props["Restaurant"]?.select?.name || "",
        invoice_date: props["Invoice Date"]?.date?.start || "",
        total_amount: props["Total Amount"]?.number || 0,
        currency: props["Currency"]?.select?.name || "CAD",
        items_count: props["Items Count"]?.number || 0,
        image_link: props["Image Link"]?.url || "",
        status: props["Status"]?.select?.name || "",
        created_time: page.created_time,
      };
    });

    return NextResponse.json({ invoices });
  } catch (error) {
    console.error("Error fetching invoices:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
