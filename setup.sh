#!/bin/bash

# Setup script for JARKOM Quiz App
# This ensures all necessary files are in place

echo "🔧 Setting up JARKOM Quiz App..."

# Copy WASM file from node_modules
echo "📦 Copying SQL.js WASM file..."
mkdir -p public
cp node_modules/sql.js/dist/sql-wasm.wasm public/sql-wasm.wasm

# Check if database exists
if [ ! -f "public/quiz.db" ]; then
    echo "🗄️  Database not found. Running seeder..."
    npm run seed
else
    echo "✅ Database already exists"
fi

echo "✨ Setup complete! Run 'npm run dev' to start the app."
