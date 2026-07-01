import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();

    // Load credentials from env or fallback to default
    const expectedUsername = process.env.AUTH_USERNAME || "admin";
    const expectedPassword = process.env.AUTH_PASSWORD || "admin123";

    if (username === expectedUsername && password === expectedPassword) {
      // Create response
      const response = NextResponse.json({ success: true, message: "Login berhasil" });

      // Set session cookie
      response.cookies.set({
        name: "tkml_session",
        value: "authenticated",
        httpOnly: true,
        path: "/",
        maxAge: 60 * 60 * 24, // 1 day in seconds
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
      });

      return response;
    }

    return NextResponse.json({ error: "Username atau password salah" }, { status: 401 });
  } catch (error: any) {
    console.error("Login API error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server saat login" }, { status: 500 });
  }
}
