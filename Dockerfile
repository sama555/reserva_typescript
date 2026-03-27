# Usamos una versión ligera de Node
FROM node:20-slim

# Directorio de trabajo
WORKDIR /app

# Copiamos archivos de dependencias
COPY package*.json ./

# Instalamos dependencias
RUN npm install

# Copiamos el resto del código
COPY . .

# Compilamos TypeScript a JavaScript
RUN npm run build

# Exponemos el puerto de Express (ejemplo 3000)
EXPOSE 3000

# Comando para arrancar la app
CMD ["npm", "start"]