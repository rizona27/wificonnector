# WiFi 小程序码生成工具 — NAS Docker 部署教程

## 前置条件

- 一台 NAS（群晖 / QNAP / 威联通 等，需支持 Docker）
- 运行 Docker 和 Docker Compose 的环境（群晖可在套件中心安装 **Container Manager**）
- 微信小程序的 **AppID** 和 **AppSecret**（在 [微信公众平台](https://mp.weixin.qq.com) > 开发管理 > 开发设置 中获取）

## 1. 将项目文件上传到 NAS

将整个 `web/` 目录上传到 NAS 的某个位置，例如：

```
/volume1/docker/wifi-qrcode/
```

目录结构如下：

```
wifi-qrcode/
  Dockerfile
  docker-compose.yml
  server.js
  package.json
  .dockerignore
  public/
    index.html
```

## 2. 配置环境变量

在 `wifi-qrcode/` 目录下新建 `.env` 文件，填入你的小程序凭证：

```env
WX_APPID=wx1234567890abcdef
WX_SECRET=a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6
```

> **注意**：`.env` 文件不要上传到 GitHub 或分享给他人。

## 3. 启动服务

SSH 登录到 NAS，或使用群晖的「任务计划」/「Container Manager」终端：

```bash
cd /volume1/docker/wifi-qrcode

# 构建镜像并启动容器（后台运行）
docker compose up -d
```

首次运行会自动拉取 Node.js 基础镜像并构建，等待 1-2 分钟。

## 4. 确认运行状态

```bash
docker compose ps
```

输出类似以下内容即表示运行成功：

```
NAME          IMAGE                        STATUS
wifi-qrcode   wifi-qrcode-wificonnector    Up 3 minutes
```

也可以访问健康检查接口：

```bash
curl http://<NAS_IP>:3000/api/health
# 返回: {"status":"ok","configured":true}
```

## 5. 使用

浏览器打开 `http://<NAS_IP>:3000`，填入 WiFi 名称和密码，点击「生成小程序码」。

生成的图片可以保存到本地，发给他人扫码使用。

## 常用命令

| 操作 | 命令 |
|------|------|
| 启动 | `docker compose up -d` |
| 停止 | `docker compose down` |
| 查看日志 | `docker compose logs -f` |
| 重启 | `docker compose restart` |
| 更新重建 | `docker compose up -d --build` |

## 防火墙 / 端口

确保 NAS 的防火墙允许 **3000 端口**（或你在 docker-compose.yml 中修改的其他端口）。

群晖：控制面板 > 安全性 > 防火墙 > 编辑规则，放行 3000 端口。

## 使用反向代理（可选）

如果希望通过域名访问并启用 HTTPS，可以使用 NAS 自带的反向代理：

**群晖**：控制面板 > 登录门户 > 高级 > 反向代理服务器

| 字段 | 值 |
|------|-----|
| 来源端口 | 443（或自定义） |
| 来源协议 | HTTPS |
| 目标端口 | 3000 |
| 目标协议 | HTTP |

完成后即可通过 `https://your-domain.com` 访问。

## 更新代码

当项目代码有更新时：

```bash
cd /volume1/docker/wifi-qrcode
git pull                         # 如果通过 git 管理
docker compose up -d --build     # 重新构建并启动
```

## 故障排查

### 生成的二维码扫描无效？

确认 `.env` 中的 `WX_APPID` 和 `WX_SECRET` 正确，且小程序已发布。

### 启动失败？

```bash
docker compose logs          # 查看错误日志
```

常见原因：
- 端口 3000 被占用 → 修改 `docker-compose.yml` 中的端口映射，如 `"3001:3000"`
- 缺少 `.env` 文件 → 按第 2 步创建
