import { seedLocations } from './seeds/locations';
import { seedAdmin } from './seeds/admin';

async function main() {
  await seedLocations();
  await seedAdmin();
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    process.exit(0);
  });