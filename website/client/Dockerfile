# ==============================================================================
# Base stage
# ==============================================================================
FROM node:26-alpine AS base

# Install Git (required for VitePress)
RUN apk add --no-cache git

WORKDIR /app

# ==============================================================================
# Dependencies installation stage
# ==============================================================================
FROM base AS deps

# Copy package.json and package-lock.json
COPY package*.json ./

# Install all dependencies (with npm cache optimization)
RUN npm ci && npm cache clean --force

# ==============================================================================
# Development stage
# ==============================================================================
FROM deps AS development

# Copy source code (exclude node_modules to avoid conflict with deps stage)
COPY --exclude=node_modules . .

EXPOSE 5173

CMD ["npm", "run", "docs:dev"]

# ==============================================================================
# Build stage — generates the static VitePress site
# ==============================================================================
FROM deps AS build

# Copy source code (exclude node_modules to avoid conflict with deps stage)
COPY --exclude=node_modules . .

RUN npm run docs:build

# ==============================================================================
# Production stage — serve the static site via nginx
# ==============================================================================
FROM nginx:stable-alpine AS production

# Copy built static files from the build stage
COPY --from=build /app/.vitepress/dist /usr/share/nginx/html

# Copy custom nginx config for VitePress clean-URL routing
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
