const isProd = process.env.NODE_ENV === 'production';
module.exports =  dbOptions = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  connectTimeout: 10000, // 10s
  // cPanel / socket vs TCP
  ...(isProd
    ? { socketPath: '/var/lib/mysql/mysql.sock' }
    : { host: process.env.DB_HOST, 
        port: Number(process.env.DB_PORT) || 3306 
    })
};