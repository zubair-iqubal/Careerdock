FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY public ./public
COPY src ./src
COPY index.html vite.config.js ./

ENV VITE_API_URL=http://localhost:8000
ENV VITE_CHATBOT_URL=http://localhost:8001
EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"]
