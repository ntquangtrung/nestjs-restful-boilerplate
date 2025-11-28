# Build stage
FROM node:22-alpine AS builder

WORKDIR /app

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

COPY . .
RUN yarn build

# Production stage
FROM node:22-alpine AS production

WORKDIR /app

# Install wget for health checks
RUN apk add --no-cache wget

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --production && yarn cache clean

COPY --from=builder /app/dist ./dist
COPY entrypoint.sh ./

RUN chmod +x entrypoint.sh

ENV NODE_ENV=production
EXPOSE 3000

ENTRYPOINT ["sh", "./entrypoint.sh"]
CMD ["node", "dist/main.js"]

# Development stage
FROM node:22-alpine AS development

WORKDIR /app

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

COPY . .
COPY entrypoint.sh ./

RUN chmod +x entrypoint.sh

ENV NODE_ENV=development
EXPOSE 3000

ENTRYPOINT ["sh", "./entrypoint.sh"]
CMD ["yarn", "start:dev"]
