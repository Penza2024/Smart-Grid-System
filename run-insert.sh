#!/bin/bash

# Load environment variables from .env.local
if [ -f .env.local ]; then
  export $(cat .env.local | xargs)
fi

# Run the insertion script
node insert-week-data.js
