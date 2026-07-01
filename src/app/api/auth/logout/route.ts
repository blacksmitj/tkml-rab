import { NextResponse } from "next/server";

export async function POST() {
  try {
    const response = NextResponse.json({ success: true, message: "Logout berhasil" });

    // Clear session cookie
    response.cookies.set({
      name: "tkml_session",
      value: "",
      httpOnly: true,
      path: "/",
      maxAge: 0, // deletes cookie immediately
    });

    return response;
  } catch (error: any) {
    console.error("Logout API error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server saat logout" }, { status: 500 });
  }
}
