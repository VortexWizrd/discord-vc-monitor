FROM node:26-alpine

WORKDIR /app

COPY package*.json tsconfig.json ./

RUN npm install

COPY src ./src

RUN npm run build

COPY drizzle/ ./drizzle/

CMD ["npm", "start"]