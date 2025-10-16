import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic"; // Forzar la generación dinámica de la respuesta

// GET /api/weather?city=London
// Respuesta: { temp: number, humidity: number, description: string }

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const city = (searchParams.get("city") || "").trim();
  if (!city) {
    return NextResponse.json({ error: "Parámetro 'city' es requerido." }, { status: 400 });
  }

  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Falta la configuración de OPENWEATHER_API_KEY." }, { status: 500 });
  }

  try {
    const url = new URL("https://api.openweathermap.org/data/2.5/weather");
    url.searchParams.set("q", city);
    url.searchParams.set("appid", apiKey);
    url.searchParams.set("units", "metric");
    url.searchParams.set("lang", "es");

    const res = await fetch(url.toString());
    const json = await res.json();
    if (!res.ok) {
      const message = json?.message || "No se pudo obtener el clima.";
      return NextResponse.json({ error: message }, { status: res.status });
    }

    const temp = json?.main?.temp;
    const humidity = json?.main?.humidity;
    const description = json?.weather?.[0]?.description ?? "";

    return NextResponse.json({ temp, humidity, description });
  } catch (e) {
    return NextResponse.json({ error: "Error al consultar el servicio de clima." }, { status: 500 });
  }
}
