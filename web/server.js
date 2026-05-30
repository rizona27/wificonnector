require('dotenv').config();
const express = require('express');
const fetch = require('node-fetch');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const APPID = process.env.WX_APPID || '';
const APPSECRET = process.env.WX_SECRET || '';

let accessToken = null;
let tokenExpiresAt = 0;

async function getAccessToken() {
  if (!APPID || !APPSECRET) {
    throw new Error('请在 .env 文件中配置 WX_APPID 和 WX_SECRET');
  }

  if (accessToken && Date.now() < tokenExpiresAt) {
    return accessToken;
  }

  const url = `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${APPID}&secret=${APPSECRET}`;
  const res = await fetch(url);
  const data = await res.json();

  if (data.errcode) {
    throw new Error(`获取 access_token 失败: ${data.errmsg} (errcode=${data.errcode})`);
  }

  accessToken = data.access_token;
  tokenExpiresAt = Date.now() + (data.expires_in - 300) * 1000;
  return accessToken;
}

app.post('/api/generate-qrcode', async (req, res) => {
  try {
    const { ssid, password, bssid } = req.body;

    if (!ssid || !password) {
      return res.status(400).json({ error: 'SSID 和密码不能为空' });
    }

    let pagePath = `pages/connect/connect?ssid=${encodeURIComponent(ssid)}&password=${encodeURIComponent(password)}`;
    if (bssid) {
      pagePath += `&bssid=${encodeURIComponent(bssid)}`;
    }

    if (Buffer.byteLength(pagePath) > 128) {
      return res.status(400).json({ error: 'WiFi 名称或密码过长，超出小程序码 path 限制 (128 字节)' });
    }

    const token = await getAccessToken();

    const wxRes = await fetch(`https://api.weixin.qq.com/wxa/getwxacode?access_token=${token}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: pagePath, width: 430 }),
    });

    const contentType = wxRes.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const errData = await wxRes.json();
      return res.status(400).json({ error: `微信 API 错误: ${errData.errmsg}`, code: errData.errcode });
    }

    const imageBuffer = await wxRes.buffer();
    res.set('Content-Type', 'image/jpeg');
    res.set('Cache-Control', 'public, max-age=3600');
    res.send(imageBuffer);
  } catch (error) {
    console.error('Generate QR code error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    configured: !!(APPID && APPSECRET),
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`WiFi 小程序码生成工具已启动: http://localhost:${PORT}`);
  if (!APPID || !APPSECRET) {
    console.warn('⚠️  请在 .env 文件中配置 WX_APPID 和 WX_SECRET');
  }
});
