"use client";
import React, { useState } from "react";

export type WeatherData = {
  temp: number;
  humidity: number;
  description: string;
};

export default function WeatherSearch() {
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<WeatherData | null>(null);

  // Función para llamar a la API del clima
  const fetchWeather = async () => {
    const trimmed = city.trim();
    if (!trimmed) {
      setError("Por favor ingresa una ciudad.");
      setData(null);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      setData(null);
      const res = await fetch(`/api/weather?city=${encodeURIComponent(trimmed)}`);
      const body = await res.json();
      if (!res.ok) {
        setError(body?.error || "No se pudo obtener el clima.");
        return;
      }
      setData(body as WeatherData);
    } catch (e) {
      setError("Error de red. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  // Permitir búsqueda al presionar Enter
  const onKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
    if (e.key === "Enter" && !loading) {
      fetchWeather();
    }
  };

  return (
    <div className="w-full max-w-md">
      <h1 className="text-2xl font-semibold mb-4">Aplicación de Clima</h1>
      <div className="flex gap-2 mb-4">
        <input
          aria-label="Nombre de la ciudad"
          placeholder="Ingresa una ciudad"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={onKeyDown}
          className="flex-1 border rounded px-3 py-2"
        />
        <button
          onClick={fetchWeather}
          disabled={loading}
          name={'Buscar'}
          className="bg-blue-600 text-white rounded px-4 py-2 disabled:opacity-60"
        >
          {loading ? "Buscando..." : "Buscar"}
        </button>
      </div>
      {error && (
        <div role="alert" className="text-red-600 mb-3">
          {error}
        </div>
      )}
      {data && (
        <section aria-label="Resultado del clima" className="space-y-1 border rounded p-3">
          <div>
            <span className="font-medium">Temperatura: {Math.round(data.temp)}°C</span>
          </div>
          <div>
            <span className="font-medium">Humedad: {data.humidity}%</span>
          </div>
          <div>
            <span className="font-medium">Descripción: {data.description}</span>
          </div>
        </section>
      )}
    </div>
  );
}
