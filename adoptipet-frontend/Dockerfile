# ca sa putem avea hot reload facem volum montat

FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm cache clean --force
RUN npm install

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev"]
