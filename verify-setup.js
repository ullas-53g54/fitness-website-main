#!/usr/bin/env node

/**
 * Verification Script for Ullas Fitness Setup
 * Run: node verify-setup.js
 */

const fs = require("fs")
const path = require("path")

console.log("\n🏋️  Ullas Fitness - Setup Verification\n")
console.log("=".repeat(50))

// Check 1: Files exist
console.log("\n✅ Checking required files...")
const requiredFiles = [
  "package.json",
  "server.js",
  ".env",
  "public/index.html",
  "public/assets/js/app.js",
  "public/assets/css/main.css",
  "scripts/001_create_fitness_schema.sql",
  "scripts/002_create_rls_policies.sql",
]

let filesOk = true
requiredFiles.forEach((file) => {
  const exists = fs.existsSync(path.join(__dirname, file))
  console.log(`  ${exists ? "✓" : "✗"} ${file}`)
  if (!exists) filesOk = false
})

// Check 2: Environment variables
console.log("\n✅ Checking environment variables...")
try {
  require("dotenv").config()
  const required = [
    "SUPABASE_URL",
    "SUPABASE_SERVICE_ROLE_KEY",
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  ]

  let envOk = true
  required.forEach((key) => {
    const hasValue = !!process.env[key]
    console.log(`  ${hasValue ? "✓" : "✗"} ${key}`)
    if (!hasValue) envOk = false
  })

  if (!envOk) {
    console.log("\n⚠️  Some environment variables are missing!")
    console.log("   Copy .env.example to .env and fill in your Supabase credentials")
  }
} catch (error) {
  console.log("  ✗ Error loading .env file")
}

// Check 3: Dependencies
console.log("\n✅ Checking dependencies...")
const packageJson = JSON.parse(fs.readFileSync("package.json", "utf8"))
const required = ["express", "@supabase/supabase-js"]

required.forEach((dep) => {
  const hasDep = !!packageJson.dependencies[dep]
  console.log(`  ${hasDep ? "✓" : "✗"} ${dep}`)
})

// Check 4: Database scripts
console.log("\n✅ Checking database scripts...")
const schema = fs.readFileSync("scripts/001_create_fitness_schema.sql", "utf8")
const policies = fs.readFileSync("scripts/002_create_rls_policies.sql", "utf8")

console.log(`  ✓ Schema script (${schema.split("\n").length} lines)`)
console.log(`  ✓ RLS policies script (${policies.split("\n").length} lines)`)

// Summary
console.log("\n" + "=".repeat(50))
console.log("\n📋 Next Steps:")
console.log("  1. Fill in .env with your Supabase credentials")
console.log("  2. Run: npm install")
console.log("  3. Run: npm run dev")
console.log("  4. Visit: http://localhost:3000")
console.log("  5. Click ⚡ icon and run 'Test API' to verify connection")
console.log("\n💡 For detailed setup instructions, see SETUP.md\n")
