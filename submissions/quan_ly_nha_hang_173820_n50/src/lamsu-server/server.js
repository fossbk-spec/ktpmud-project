const express = require('express');
const mongoose = require('mongoose');
const route = require('./src/router/main.router');
const os = require('os');
const http = require('http');
const cors = require('cors');
const path = require('path');
require("dotenv").config();

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/lamsudatabase';

app.set('trust proxy', 1);
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

const corsOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim()).filter(Boolean)
  : null;
app.use(cors(corsOrigins && corsOrigins.length > 0 ? { origin: corsOrigins, credentials: true } : {}));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const swaggerUi = require('swagger-ui-express');
const fs = require('fs');
const K = require('./src/common/k');


mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('✅ Đã kết nối MongoDB');
  })
  .catch((err) => console.error('❌ Lỗi kết nối MongoDB:', err));

app.get('/', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'lamsu-server',
    docs: '/docs'
  });
});

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    dbState: mongoose.connection.readyState
  });
});

if (fs.existsSync('./swagger-output.json')) {
  const swaggerFile = require('./swagger-output.json');
  if (process.env.RENDER_EXTERNAL_HOSTNAME) {
    swaggerFile.host = process.env.RENDER_EXTERNAL_HOSTNAME;
    swaggerFile.schemes = ['https'];
  } else if (process.env.NODE_ENV === 'production') {
    delete swaggerFile.host;
    delete swaggerFile.schemes;
  }
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerFile, {
    swaggerOptions: {
      defaultModelsExpandDepth: -1
    }
  }));
}

route(app);
app.use((err, _, res, __) => {
  const statusCode = err.statusCode || 500;
  const response = {
    status: 'error',
    code: K.CODE_SYSTEM_ERROR,
    message: err.message || 'Lỗi hệ thống'
  };
  if (err.code !== undefined && err.code !== null) {
    response.code = err.code;
  }
  return res.status(statusCode).json(response);
});

const getLocalIP = () => {
  const interfaces = os.networkInterfaces();
  for (let name in interfaces) {
    for (let iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
};

const IP = getLocalIP();
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server chạy tại http://${IP}:${PORT} (và http://localhost:${PORT})`);
});