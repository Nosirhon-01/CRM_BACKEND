const { execSync } = require('child_process');

try {
  console.log("Running prisma generate...");
  const output = execSync('npx prisma generate', { 
    env: { ...process.env, DATABASE_URL: "postgresql://postgres:1234@localhost:5432/crm?schema=public" } 
  });
  console.log(output.toString());
} catch (e) {
  console.error("Failed to run prisma generate");
  console.error("STDOUT:", e.stdout?.toString());
  console.error("STDERR:", e.stderr?.toString());
}
