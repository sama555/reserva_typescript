import express, { Request, Response } from 'express';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

// Cargamos variables de entorno
dotenv.config();

const app = express();
const PORT= 3000;

app.use(express.json());

// Configuración de la conexión
const dbConfig = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER ,
  password: process.env.DB_PASSWORD ,
  database: process.env.DB_NAME ,
};

// Función para conectar con la base de datos con reintentos
async function connectWithRetry(retries = 5) {
  while (retries) {
    try {
      const connection = await mysql.createConnection(dbConfig);
      console.log('✅ Conectado a MySQL exitosamente');
      return connection;
    } catch (err) {
      console.error(`❌ Error al conectar (quedan ${retries} intentos):`, err);
      retries -= 1;
      // Esperar 5 segundos antes de reintentar
      await new Promise(res => setTimeout(res, 5000));
    }
  }
  process.exit(1); // Si falla todos los intentos, cerramos el proceso
}

// Rutas
app.get('/', (req: Request, res: Response) => {
  res.send({ message: '¡API con TypeScript y Docker funcionando!' });
});

// Ruta para probar la DB
app.get('/prueba-db', async (req: Request, res: Response) => {
  try {
    const connection = await mysql.createConnection(dbConfig);
    const [rows] = await connection.execute('SELECT 1 + 1 AS result');
    await connection.end();
    res.json({ 
      status: 'Conexión a DB OK', 
      data: rows 
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Error de conexión', 
      details: error 
    });
  }
});

// Iniciar servidor tras verificar DB
connectWithRetry().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
  });
});