FROM docker.aikido.io/8f406c9740eb7535e34f/node:22.23.5-bookworm-slim-aikido

WORKDIR /app
COPY package.json ./
RUN npm install
COPY . .

RUN npm run seed

EXPOSE 4000
CMD ["npm", "start"]
