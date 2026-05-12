import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET() {
  try {
    const { data: results, error } = await supabase
      .from('portfolios')
      .select('username, data')
      .order('created_at', { ascending: false });

    if (error) throw error;

    const portfolios = results.map((item: any) => ({
      slug: item.username,
      name: item.data.name || "Anonymous",
      title: item.data.title || "Professional",
      image: item.data.image || null,
      skills: item.data.skills?.slice(0, 3) || []
    }));

    return NextResponse.json({ portfolios });
  } catch (error) {
    console.error("List error:", error);
    return NextResponse.json({ error: "Failed to list portfolios" }, { status: 500 });
  }
}
