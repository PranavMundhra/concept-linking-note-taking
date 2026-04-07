# ================================================================
# FRONTEND DOCKERFILE
# React Application Container
# Author: Anushka (Platform Engineer)
# Sprint: 1
# ================================================================

FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files
# Note: Abhishek will create these files with React dependencies
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy application code
COPY . .

# Expose port
EXPOSE 3000

# Start development server
CMD ["npm", "start"]