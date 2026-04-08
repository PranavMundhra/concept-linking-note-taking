# ================================================================
# BACKEND DOCKERFILE
# Django REST API Container
# Author: Anushka (Platform Engineer)
# Sprint: 1
# ================================================================

FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Install system dependencies
RUN apt-get update --fix-missing && apt-get install -y --fix-missing \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements file
# Note: Pranav will create this file with Django, DRF, neo4j-driver, etc.
COPY requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Expose port
EXPOSE 8000

# Run migrations and start server
# Note: In production, migrations should be run separately
CMD python manage.py migrate && python manage.py runserver 0.0.0.0:8000