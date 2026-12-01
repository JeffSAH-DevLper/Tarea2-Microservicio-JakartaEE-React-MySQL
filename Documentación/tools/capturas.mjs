import { chromium } from 'playwright-core';
import { writeFile } from 'node:fs/promises';

const BASE_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
const SALIDA = process.env.EVIDENCIAS_DIR || 'evidencias';
const modo = process.argv[2] || 'flujo';
const navegador = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage']
});
const pagina = await navegador.newPage({ viewport: { width: 1280, height: 900 } });
const peticiones = [];

pagina.on('request', (peticion) => {
    if (peticion.url().includes('/api/v1/productos')) {
        peticiones.push({ evento: 'request', metodo: peticion.method(), url: peticion.url() });
    }
});
pagina.on('response', (respuesta) => {
    if (respuesta.url().includes('/api/v1/productos')) {
        peticiones.push({ evento: 'response', estado: respuesta.status(), url: respuesta.url() });
    }
});

if (modo === 'resiliencia') {
    await pagina.goto(BASE_URL, { waitUntil: 'networkidle' });
    await pagina.locator('.aviso').waitFor();
    await pagina.screenshot({ path: `${SALIDA}/05-resiliencia-sin-backend.png`, fullPage: true });
    console.log('Captura de resiliencia guardada.');
} else {
    await pagina.goto(BASE_URL, { waitUntil: 'networkidle' });
    await pagina.locator('tbody tr').first().waitFor();
    await pagina.screenshot({ path: `${SALIDA}/01-catalogo-inicial.png`, fullPage: true });

    await pagina.getByPlaceholder('Nombre del producto').fill('Monitor 24 pulgadas');
    await pagina.getByPlaceholder('Precio ($)').fill('189.99');
    await pagina.getByPlaceholder('Stock').fill('14');
    await pagina.screenshot({ path: `${SALIDA}/02-formulario-lleno.png`, fullPage: true });

    await pagina.getByRole('button', { name: 'Guardar producto' }).click();
    const filaNueva = pagina.locator('tbody tr', { hasText: 'Monitor 24 pulgadas' });
    await filaNueva.waitFor();
    await pagina.screenshot({ path: `${SALIDA}/03-producto-creado.png`, fullPage: true });

    await filaNueva.getByRole('button', { name: 'Eliminar' }).click();
    await filaNueva.waitFor({ state: 'detached' });
    await pagina.screenshot({ path: `${SALIDA}/04-producto-eliminado.png`, fullPage: true });
    console.log('Capturas del flujo CRUD guardadas.');
}

await writeFile(`${SALIDA}/06-peticiones-red.json`, JSON.stringify(peticiones, null, 2));
await navegador.close();
