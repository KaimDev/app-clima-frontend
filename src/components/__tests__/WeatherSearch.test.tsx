// Pruebas de integración de la UI para el componente WeatherSearch.
// Objetivo: validar que el flujo de búsqueda funcione (éxito y error),
// que se muestren los datos y errores accesibles, y que las interacciones
// con teclado y mouse disparen las solicitudes correctamente.
import React from 'react';
import {render, screen, fireEvent, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import WeatherSearch from '@/components/WeatherSearch';


// Utilidad para simular fetch a la API del clima.
// - body: respuesta que devolverá fetch.json()
// - status: código HTTP para controlar ok/errores
const mockFetch = (body: any, status = 200) => {
    const ok = status >= 200 && status < 300;
    // @ts-ignore override global
    global.fetch = jest.fn().mockImplementation(async () => ({
        ok,
        status,
        json: async () => body,
    }));
};

describe('WeatherSearch', () => {
    beforeEach(() => {
        // Asegura que no haya residuos de mocks entre pruebas
        jest.resetAllMocks();
    });

    it('muestra la información del clima después de una búsqueda exitosa', async () => {
        // Simular respuesta exitosa de la API
        mockFetch({temp: 20.4, humidity: 50, description: 'soleado'}, 200);

        render(<WeatherSearch/>);

        // Escribir la ciudad en el campo asociado a su etiqueta accesible
        const input = screen.getByLabelText('Nombre de la ciudad');
        await userEvent.type(input, 'Madrid');

        // Lanzar la búsqueda haciendo click en el botón
        const button = screen.getByRole('button', {name: 'Buscar'});
        await userEvent.click(button);

        // Esperar a que se rendericen los resultados (sincronización con la UI)
        await waitFor(() => {
            expect(screen.getByText(/Temperatura:/i)).toBeInTheDocument();
        });

        // Verificar contenido mostrado con formato esperado
        expect(screen.getByText(/Temperatura:/i)).toHaveTextContent('Temperatura: 20°C');
        expect(screen.getByText(/Humedad:/i)).toHaveTextContent('Humedad: 50%');
        expect(screen.getByText(/Descripción:/i)).toHaveTextContent('Descripción: soleado');

        // Verifica que haya hecho la llamada correcta (loose match to avoid brittle full URL checks)
        expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining('/api/weather?city=Madrid'));
    });

    it('maneja correctamente un error cuando se ingresa un nombre de ciudad inválido', async () => {
        // Simular error 404 de la API (ciudad inexistente)
        mockFetch({error: 'city not found'}, 404);

        render(<WeatherSearch/>);

        // Disparar la búsqueda con una ciudad inválida
        await userEvent.type(screen.getByLabelText('Nombre de la ciudad'), 'NoExiste');
        await userEvent.click(screen.getByRole('button', {name: 'Buscar'}));

        // Debe mostrarse un mensaje accesible con role="alert"
        await screen.findByRole('alert');
        expect(screen.getByRole('alert')).toHaveTextContent(/city not found|No se pudo obtener el clima/i);
    });

    it('el campo de entrada y el botón de búsqueda funcionan correctamente (click y Enter)', async () => {
        // Respuesta exitosa por defecto para ambas interacciones
        mockFetch({temp: 10, humidity: 70, description: 'nublado'}, 200);

        render(<WeatherSearch/>);

        const input = screen.getByLabelText('Nombre de la ciudad');
        await userEvent.type(input, 'Bogotá');

        // Probar que la tecla Enter en el input dispare la búsqueda
        fireEvent.keyDown(input, {key: 'Enter'});

        await screen.findByText(/Temperatura:/i);

        // Ahora probar que el click en el botón también dispare la búsqueda
        await userEvent.clear(input);
        await userEvent.type(input, 'Lima');
        await userEvent.click(screen.getByRole('button', {name: /Buscar|Buscando/}));

        await screen.findByText(/Temperatura:/i);

        // Debería haber llamado fetch al menos dos veces (Enter + click)
        expect((global.fetch as jest.Mock).mock.calls.length).toBeGreaterThanOrEqual(2);
    });
});
