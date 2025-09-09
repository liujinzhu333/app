// electron/db.js
// 数据库连接
const { app } = require('electron')
const Database = require('better-sqlite3')
const path = require('path')
const fs = require('fs')
const crypto = require('crypto')
const { tableColumn } = require('./config')

class DatabaseService {
  constructor() {
    this.dbPath = path.join(app.getPath('userData'), 'app-database.db')
    this.ensureDbDirectory()
    this.db = new Database(this.dbPath)
    this.initializeDatabase()
    this.prepareStatements()
  }

  ensureDbDirectory() {
    const dir = path.dirname(this.dbPath)
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }
  }

  initializeDatabase() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS todos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tag TEXT NOT NULL DEFAULT 'general',
        status TEXT NOT NULL DEFAULT 'pending',
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
      
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
      
      CREATE TABLE IF NOT EXISTS documents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        user_id INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
      );
    `)
    
    // 添加索引
    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_documents_user ON documents (user_id);
      CREATE INDEX IF NOT EXISTS idx_documents_updated ON documents (updated_at);
    `)
  }

  prepareStatements() {
    this.statements = {
      createUser: this.db.prepare(`
        INSERT INTO users (username, email, password_hash)
        VALUES (@username, @email, @password_hash)
      `),
      getUserList: this.db.prepare('SELECT * FROM users'),
      getUserById: this.db.prepare('SELECT * FROM users WHERE id = ?'),
      getUserByUsername: this.db.prepare('SELECT * FROM users WHERE username = ?'),
      
      updateUser: this.db.prepare(`
        UPDATE users 
        SET username = @username, email = @email 
        WHERE id = @id
      `),
      
      deleteUser: this.db.prepare('DELETE FROM users WHERE id = ?'),
      
      createDocument: this.db.prepare(`
        INSERT INTO documents (title, content, user_id)
        VALUES (@title, @content, @user_id)
      `),
      
      getDocumentById: this.db.prepare('SELECT * FROM documents WHERE id = ?'),
      getDocumentsByUser: this.db.prepare('SELECT * FROM documents WHERE user_id = ? ORDER BY updated_at DESC'),
      
      updateDocument: this.db.prepare(`
        UPDATE documents 
        SET title = @title, content = @content, updated_at = CURRENT_TIMESTAMP
        WHERE id = @id
      `),
      
      deleteDocument: this.db.prepare('DELETE FROM documents WHERE id = ?'),
      
      getSetting: this.db.prepare('SELECT value FROM settings WHERE key = ?'),
      
      setSetting: this.db.prepare(`
        INSERT OR REPLACE INTO settings (key, value)
        VALUES (@key, @value)
      `)
    }
  }
  /** 公共管理 */
  getTableList() {
    const tables = this.db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(t => t.name);
    const list = []
    // 遍历表并输出结构
    tables.forEach(table => {
      // 输出字段结构
      const schema = this.db.prepare(`PRAGMA table_info(${table})`).all()
      list.push({
        table_name: table,
        columns: schema,
      })
    })
    return list
  }
  // 添加新数据
  createItem(params) {
    const tableConfig = tableColumn[params.table]
    if (!tableConfig) {
      throw new Error(`Table configuration for '${params.table}' not found.`)
    }
    // 设置默认值
    tableConfig.forEach(col => {
      if (params[col.prop] === undefined && col.default !== undefined) {
        params[col.prop] = col.default
      }
    })
    const requiredCols = tableConfig.map(col => col.prop)
    const valuesCol = requiredCols.map(col => `@${col}`)
    // 插入数据
    const result = this.db.prepare(`
      INSERT INTO ${params.table} (${requiredCols.join(', ')})
      VALUES (${valuesCol.join(', ')});
    `).run(params)
    return result.lastInsertRowid
  }
  // 更新数据
  updateItem(params) {
    const tableConfig = tableColumn[params.table]
    if (!tableConfig) {
      throw new Error(`Table configuration for '${params.table}' not found.`)
    }
    const setCols = tableConfig
      .filter(col => col.prop !== 'id' && params[col.prop] !== undefined)
      .map(col => `${col.prop} = @${col.prop}`)
    if (setCols.length === 0) {
      throw new Error('No columns to update.')
    }
    const result = this.db.prepare(`
      UPDATE ${params.table}
      SET ${setCols.join(', ')}
      WHERE id = @id;
    `).run(params)
    return result.changes
  }
  // 获取列表
  getList(params) {
    return this.db.prepare(`SELECT * FROM ${params.table}`).all()
  }
  // 删除数据
  deleteItem(params) {
    return this.db.prepare(`DELETE FROM ${params.table} WHERE id = ?`).run(params.id)
  }

  // 用户管理
  createUser(username, email, password) {
    const passwordHash = this.hashPassword(password)
    const result = this.statements.createUser.run({
      username,
      email,
      password_hash: passwordHash
    })
    return result.lastInsertRowid
  }
  getUserList() {
    return this.statements.getUserList.all()
  }

  getUserById(id) {
    return this.statements.getUserById.get(id)
  }

  getUserByUsername(username) {
    return this.statements.getUserByUsername.get(username)
  }

  updateUser(id, username, email) {
    this.statements.updateUser.run({ id, username, email })
  }

  deleteUser(id) {
    this.statements.deleteUser.run(id)
  }

  // 文档管理
  createDocument(title, content, userId) {
    const result = this.statements.createDocument.run({
      title,
      content,
      user_id: userId
    })
    return result.lastInsertRowid
  }

  getDocumentById(id) {
    return this.statements.getDocumentById.get(id)
  }

  getDocumentsByUser(userId) {
    return this.statements.getDocumentsByUser.all(userId)
  }

  updateDocument(id, title, content) {
    this.statements.updateDocument.run({ id, title, content })
  }

  deleteDocument(id) {
    this.statements.deleteDocument.run(id)
  }

  // 设置管理
  getSetting(key) {
    const row = this.statements.getSetting.get(key)
    return row ? row.value : null
  }

  setSetting(key, value) {
    this.statements.setSetting.run({ key, value })
  }

  // 安全辅助方法
  hashPassword(password) {
    const salt = crypto.randomBytes(16).toString('hex')
    const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex')
    return `${salt}:${hash}`
  }

  verifyPassword(password, storedHash) {
    const [salt, hash] = storedHash.split(':')
    const verifyHash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex')
    return hash === verifyHash
  }

  // 备份数据库
  backupDatabase() {
    const backupPath = path.join(app.getPath('userData'), 'backups', `db-backup-${Date.now()}.db`)
    this.ensureDbDirectory(path.dirname(backupPath))
    fs.copyFileSync(this.dbPath, backupPath)
    return backupPath
  }

  // 关闭数据库
  close() {
    this.db.close()
  }
}

module.exports = new DatabaseService()