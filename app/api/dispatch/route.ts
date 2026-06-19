import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { agentId, toNumber, fromNumberId, context } = await req.json();

    const apiKey = process.env.OMNIDIMENSION_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ success: false, error: "OMNIDIMENSION_API_KEY not set in environment variables." }, { status: 500 });
    }

    const body: Record<string, unknown> = {
      agent_id: agentId,
      to_number: toNumber,
      call_context: context || {},
    };

    if (fromNumberId) {
      body.from_number_id = parseInt(fromNumberId);
    }

    const res = await fetch("https://api.omnidim.io/api/v1/call/dispatch", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    });

    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json({ success: false, error: data?.message || data?.error || "Omnidimension API error." }, { status: res.status });
    }

    return NextResponse.json({ success: true, data });
  } catch (err) {
    console.error("Dispatch error:", err);
    return NextResponse.json({ success: false, error: "Internal server error." }, { status: 500 });
  }
}
