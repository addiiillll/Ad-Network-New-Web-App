import 'dotenv/config';
import { seedLocations } from './seeds/locations';
import { seedAdmin } from './seeds/admin';
import { seedCategories } from './seeds/categories';

async function main() {
  await seedLocations();
  await seedCategories();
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
