#!/bin/bash
set -e

echo "Compilando projeto..."
npm run build

echo "Fazendo deploy no Firebase..."
npx -y firebase-tools@latest deploy --only hosting --project andrelemos-blog

echo "Deploy concluído!"
