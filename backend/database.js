import pg from 'pg'

const { Pool } = pg
const aivenHost = 'pg-1fec9cbe-soycecytem-eda1.c.aivencloud.com'
const isAivenConfiguration = process.env.DB_HOST?.includes('aivencloud.com')

const pool = new Pool({
  host: isAivenConfiguration ? process.env.DB_HOST : aivenHost,
  port: Number(isAivenConfiguration ? process.env.DB_PORT : 16318),
  user: isAivenConfiguration ? process.env.DB_USER : 'avnadmin',
  password: process.env.DB_PASSWORD,
  database: isAivenConfiguration ? process.env.DB_NAME : 'defaultdb',
  ssl: process.env.DB_CA_CERT
    ? { rejectUnauthorized: true, ca: process.env.DB_CA_CERT }
    : { rejectUnauthorized: false },
})

function replaceQuestionMarks(sql) {
  let parameterIndex = 0
  return sql.replace(/\?/g, () => `$${++parameterIndex}`)
}

function addInsertReturning(sql) {
  if (/RETURNING/i.test(sql)) return sql
  if (/INSERT INTO producto/i.test(sql)) {
    return `${sql} RETURNING id_producto`
  }
  if (/INSERT INTO fabricante/i.test(sql)) {
    return `${sql} RETURNING id_fabricante`
  }
  return sql
}

async function executeWith(client, sql, parameters = []) {
  const normalizedSql = replaceQuestionMarks(sql)
  const isSelect = /^\s*SELECT/i.test(normalizedSql)
  const isInsert = /^\s*INSERT/i.test(normalizedSql)
  const statement = isInsert ? addInsertReturning(normalizedSql) : normalizedSql
  const result = await client.query(statement, parameters)

  if (isSelect) {
    return [result.rows, result.fields]
  }

  if (isInsert) {
    const idColumn = /INSERT INTO producto/i.test(statement)
      ? 'id_producto'
      : 'id_fabricante'
    return [{
      insertId: result.rows[0]?.[idColumn],
      affectedRows: result.rowCount,
    }, result.fields]
  }

  return [{ affectedRows: result.rowCount }, result.fields]
}

const database = {
  async query(sql, parameters = []) {
    return executeWith(pool, sql, parameters)
  },
  async execute(sql, parameters = []) {
    return executeWith(pool, sql, parameters)
  },
  async getConnection() {
    const client = await pool.connect()
    return {
      async beginTransaction() {
        await client.query('BEGIN')
      },
      async execute(sql, parameters = []) {
        return executeWith(client, sql, parameters)
      },
      async commit() {
        await client.query('COMMIT')
      },
      async rollback() {
        await client.query('ROLLBACK')
      },
      release() {
        client.release()
      },
    }
  },
}

export default database
