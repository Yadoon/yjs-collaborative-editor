// src/server.ts

import { Server } from "@hocuspocus/server";
import { Database } from '@hocuspocus/extension-database';
import mysql from 'mysql2/promise';
// 1. 设置数据库连接池
const mysqlConfig = {
  host: '10.225.137.189',
  user: 'wangliyang',
  port: 13306,
  password: 'wangliyang@123!', // 替换为你的密码
  database: 'documents', // 替换为你的数据库名
  waitForConnections: true,
  connectionLimit: 10, // 连接池中的最大连接数
  queueLimit: 0,
};

const pool = mysql.createPool(mysqlConfig);

// 配置服务器
const server = new Server({
  port: 1234, // 服务器监听的端口
  // 注册扩展，实现数据持久化
     extensions: [
    new Database({
      // 从 MySQL 加载文档
      fetch: async ({ documentName }) => {
        const [rows] = await pool.execute('SELECT data FROM tb_document WHERE name = ?', [documentName]);
        const row = (rows as any[])[0];
        return row ? row.data : null;
      },
      // 将文档存储到 MySQL
      store: async ({ documentName, state }) => {
        // 使用 INSERT ... ON DUPLICATE KEY UPDATE 实现 "upsert"
        await pool.execute(
          'INSERT INTO tb_document (name, data) VALUES (?, ?) ON DUPLICATE KEY UPDATE data = ?',
          [documentName, state, state]
        );
      },
    }),
  ],
  // 每次有新连接时触发
  async connected({ connection, documentName }) {
    console.log(`[+] New connection to document: "${documentName}"`);
    console.log("connections:");

  },

  // 每次有客户端断开连接时触发
  async onDisconnect({ documentName }) {
    console.log(`[-] Connection closed on document: "${documentName}"`);
  },
});

// 启动服务器
server.listen();

console.log(`Hocuspocus server listening on ws://127.0.0.1:8080`);