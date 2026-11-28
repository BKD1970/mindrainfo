import { NextResponse } from "next/server";

const GITHUB_EXE_URL =
  "https://github.com/BKD1970/mindrainfo-downloads/releases/download/v1.0.0/BatteryHealthChecker.exe";

export async function GET() {
  return NextResponse.redirect(GITHUB_EXE_URL, 302);
}