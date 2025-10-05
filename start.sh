
echo "🔧 Initialisation du projet Fleet..."

if ! command -v node &> /dev/null; then
  echo "❌ Node.js n'est pas installé. Installez-le avant de continuer."
  exit 1
fi

if ! command -v npm &> /dev/null; then
  echo "❌ npm n'est pas installé. Installez-le avant de continuer."
  exit 1
fi

NODE_VERSION=$(node -v)
NPM_VERSION=$(npm -v)
echo "✅ Node.js $NODE_VERSION détecté, npm $NPM_VERSION"

echo "📦 Vérification des dépendances du backend..."
if [ ! -d "backend/node_modules" ]; then
  echo "📥 Installation des dépendances backend..."
  (cd backend && npm install)
else
  echo "✅ Dépendances backend déjà installées."
fi

DB_FILE="backend/fleet.db"
echo "📀 Vérification de la base de données..."
if [ -f "$DB_FILE" ]; then
  echo "💡 DB existante détectée — test des contraintes FK..."
  node -e "
    const Database = require('better-sqlite3');
    const db = new Database('$DB_FILE');
    db.pragma('foreign_keys = ON');
    try { db.prepare('INSERT INTO devices (name, type, owner_id) VALUES (\"test\", \"Laptop\", NULL)').run(); process.exit(0); } 
    catch(e) { process.exit(1); }
  "
  if [ $? -ne 0 ]; then
    echo "⚠️ DB corrompue ou contraintes FK invalides — suppression et réinitialisation..."
    rm "$DB_FILE"
  else
    echo "✅ Base de données OK."
  fi
fi

echo "🚀 Démarrage du backend sur http://localhost:4000..."
(cd backend && npm run dev &)

echo "📦 Vérification des dépendances du frontend..."
if [ ! -d "frontend/node_modules" ]; then
  echo "📥 Installation des dépendances frontend..."
  (cd frontend && npm install)
else
  echo "✅ Dépendances frontend déjà installées."
fi

echo "🌐 Démarrage du frontend sur http://localhost:5173..."
(cd frontend && npm run dev &)

wait
