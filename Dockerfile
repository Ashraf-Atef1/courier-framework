# Multi-stage build for production optimization

# ----------------- Builder Stage -----------------
# This stage builds the TypeScript into JavaScript
FROM node:24.5.0-alpine AS builder

WORKDIR /app

COPY package*.json ./

# Install ALL dependencies (including devDependencies) to build the app
RUN npm ci

COPY . .

# Build the application
RUN npm run build

# ----------------- Production Stage -----------------
# This stage creates the final, lean image
FROM node:24.5.0-alpine AS production

# Create a non-root user for security
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nestjs -u 1001

WORKDIR /app

# Copy package files for installing only production dependencies
COPY package*.json ./

# Install ONLY production dependencies for a smaller image size
RUN npm ci --only=production && npm cache clean --force

# Copy the compiled application from the builder stage
COPY --from=builder /app/dist ./dist

# Copy environment file template
COPY env.example .env.example

# Set ownership to the non-root user
RUN chown -R nestjs:nodejs /app
USER nestjs

EXPOSE 3000

# Health check to ensure the app is running
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/api/v1/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

# Start the application
CMD ["node", "dist/src/main"]
