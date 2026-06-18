import { connectDB, sql } from './config/db.js'

const main = async () => {
  await connectDB()
  const res = await sql.query`SELECT TOP 10 account_id, username, role, password FROM Account`
  console.log(res.recordset)
}

main().catch(err => { console.error(err); process.exit(1) })
