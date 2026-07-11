#!/bin/bash
set -e

echo "Compilando projeto..."
NEXT_EXPORT=true npm run build

echo "Preparando pasta de deploy do Firebase..."
rm -rf .firebase-public
mkdir -p .firebase-public/blog

echo "Copiando build para dentro de /blog..."
cp -R out/* .firebase-public/blog/

echo "Fazendo deploy no Firebase..."
npx -y firebase-tools@latest deploy --only hosting --project andrelemos-blog

echo "Deploy concluído!"
