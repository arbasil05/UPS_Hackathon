require('dotenv').config();
const prisma = require('./src/config/db.js');

async function main() {
  const users = await prisma.user.findMany({
    select: { email: true, role: true, name: true }
  });
  console.log(users);
}

main().finally(() => process.exit(0));
