import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;
    
    const { data, error } = await supabase
      .from('portfolios')
      .select('data')
      .eq('username', username.toLowerCase())
      .single();

    if (error || !data) {
      return NextResponse.json({ error: "Portfolio not found" }, { status: 404 });
    }

    return NextResponse.json(data.data);
  } catch (error) {
    console.error("Read error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
