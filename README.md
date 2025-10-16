# Aplicación de Clima (Next.js)

Aplicación simple para consultar el clima actual de cualquier ciudad usando la API pública de OpenWeatherMap. Permite buscar por ciudad y muestra:
- Temperatura actual (°C)
- Humedad (%)
- Descripción del clima (por ejemplo, "soleado", "nublado")

Incluye pruebas unitarias con Jest y React Testing Library con un coverage mínimo del 80%.

## Requisitos previos
- Node.js 18+ (recomendado 20+)
- Una API Key de OpenWeatherMap: https://openweathermap.org/

Crea un archivo `.env.local` en la raíz del proyecto con:

```
OPENWEATHER_API_KEY=TU_API_KEY_AQUI
```

## Ejecutar la aplicación

Instala las dependencias y levanta el servidor de desarrollo:

```
npm install
npm run dev
```

Abre http://localhost:3000

## Estructura relevante
- `src/components/WeatherSearch.tsx`: componente con el campo de búsqueda, botón, manejo de estados y render del resultado.
- `src/app/api/weather/route.ts`: API interna que consulta OpenWeatherMap y normaliza la respuesta.
- `src/app/page.tsx`: página principal que renderiza el componente de clima.

## Pruebas unitarias
Este proyecto está configurado con Jest y React Testing Library.

Comandos:

```
# Ejecutar pruebas
npm test

# Ejecutar pruebas con cobertura
npm run test:coverage
```

El umbral de cobertura global está configurado al 80%.

### ¿Qué se prueba?
- Muestra de la información del clima tras una búsqueda exitosa.
- Manejo de error cuando se ingresa un nombre de ciudad inválido.
- Funcionamiento del input y del botón (click y Enter).

Las pruebas se encuentran en `src/components/__tests__/WeatherSearch.test.tsx` y usan mocks de `fetch`, por lo tanto no requieren la API Key para ejecutarse.
