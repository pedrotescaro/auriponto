/* global __dirname */
// Copia as imagens da orelha do atlas para dentro do relatório, em texto.
// O PDF é gerado sem acesso aos arquivos do app, então a imagem precisa ir junto.
//   node scripts/pdf-ear.js     rode de novo sempre que ear-anterior ou ear-posterior mudarem
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const data = name => `data:image/webp;base64,${fs.readFileSync(path.join(root, 'assets/images', name)).toString('base64')}`;
fs.writeFileSync(path.join(root, 'src/services/pdf/earRelief.ts'),
  `// Gerado por scripts/pdf-ear.js. Não edite à mão.\nexport const EAR_RELIEF = {\n  anterior: '${data('ear-anterior.webp')}',\n  posterior: '${data('ear-posterior.webp')}',\n} as const;\n`);
