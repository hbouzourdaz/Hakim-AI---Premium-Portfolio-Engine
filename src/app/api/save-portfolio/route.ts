import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { supabase } from "@/lib/supabase";
import { put } from "@vercel/blob";

export async function POST(req: Request) {
  try {
    const { userId: clerkId } = await auth();
    const { username, data } = await req.json();
    
    if (!username) return NextResponse.json({ error: "Username required" }, { status: 400 });

    // Handle Image Upload to Vercel Blob if it's Base64
    if (data.image && data.image.startsWith("data:image")) {
      try {
        const base64Data = data.image.replace(/^data:image\/\w+;base64,/, "");
        const buffer = Buffer.from(base64Data, 'base64');
        const filename = `${username.toLowerCase()}-${Date.now()}.jpg`;
        
        const blob = await put(`uploads/${filename}`, buffer, {
          access: 'public',
          contentType: 'image/jpeg'
        });
        
        data.image = blob.url;
      } catch (err) {
        console.error("Vercel Blob upload error:", err);
      }
    }

    // Save to Supabase (Upsert by username)
    const { error } = await supabase
      .from('portfolios')
      .upsert({
        userId: clerkId,
        username: username.toLowerCase().replace(/[^a-z0-9_-]/g, '-'),
        data: data,
        updated_at: new Date().toISOString()
      }, { onConflict: 'username' });

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Save error:", error);
    return NextResponse.json({ error: error.message || "Failed to save data" }, { status: 500 });
  }
}
