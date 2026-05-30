FROM node:18-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --omit=dev && npm cache clean --force

COPY public/ ./public/
COPY server.js ./

EXPOSE 3000

CMD ["node", "server.js"]
