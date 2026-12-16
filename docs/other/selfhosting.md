---
title: 自托管 FMHY
description: 本指南将帮助你在本地搭建并运行自己的 FMHY 实例。
---

# 自托管

:::warning
请注意，你**必须**将自己的实例与官方站点（fmhy.net）区分开来，以避免混淆。相关步骤见第 4 步。
:::

本指南将帮助你在本地搭建并运行自己的 FMHY 实例。

### Docker（实验性）

要运行本地实例，你需要安装 [Docker](https://docs.docker.com/get-docker/) 和 [Docker Compose](https://docs.docker.com/compose/install/)。

安装两者之后，运行以下命令：

```bash
git clone https://github.com/fmhy/edit.git
cd edit
sudo docker compose up --build
```

构建镜像并启动容器可能需要几分钟，容器将在 4173 端口运行。

### Nix Flake

你可以使用 [nix](https://nixos.org/) 来搭建开发环境，我们提供了一个可配置好 `nodejs` 和 `pnpm` 的 [flake](https://nixos.wiki/wiki/Flakes)。

1. Fork 该仓库，并使用 `git clone https://github.com/fmhy/edit.git` 将其克隆到本地。
2. 运行 `nix flake update` 更新 flake 锁文件。
3. 运行 `nix develop` 进入开发环境。
4. 进行你的修改。
5. 运行 `exit` 退出开发环境。

### 手动

你需要安装以下内容：
- [Git](https://git-scm.com/downloads)
- [Node.js](https://nodejs.org/en/download/) - 安装 25.2.1 版本
- [pnpm 9.12.2+](https://pnpm.io/installation)

#### 第 1 步：克隆仓库

```bash
git clone https://github.com/fmhy/edit.git
cd edit
```

#### 第 2 步：安装依赖

使用 pnpm 安装项目依赖：

```bash
pnpm install
```

#### 第 3 步：开发模式

要在开发模式下运行项目：

```bash
# 以开发模式启动文档站点
pnpm docs:dev

# 以开发模式启动 API（如需要）
pnpm api:dev
```

开发服务器默认会在 `http://localhost:5173` 启动。

#### 第 4 步：构建生产版本

你需要更新以下内容：
- `meta`：`docs/.vitepress/constants.ts` 中的常量
  - `name`：你实例的名称
  - `hostname`：你的域名
  - `description`：你实例的描述
  - `tags`：Opengraph 标签
  - `build`：构建选项（可通过[环境变量](/other/selfhosting#environment-variables)配置）
- `docs/index.md`
  - `title`
  - `description`
  - `hero.name`
  - `hero.tagline`

要为生产环境构建项目：

```bash
# 构建文档站点
pnpm docs:build

# 使用 Node.js 预设构建 API（如需要）
NITRO_PRESET=node pnpm api:build
```

#### 第 5 步：预览生产构建

要在本地预览生产构建：

```bash
# 预览文档站点
pnpm docs:preview

# 预览 API（如需要）
pnpm api:preview
```

#### 第 6 步：部署

更多信息请参阅 [VitePress 部署指南](https://vitepress.dev/guide/deploy)。

### API 部署

如果你想部署 API 组件（反馈系统），你需要设置 Cloudflare Workers 和 KV 存储。

#### 前置条件

- 一个 [Cloudflare 账号](https://dash.cloudflare.com/sign-up)
- 全局安装 [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/)

#### 第 1 步：配置 Wrangler

用你的 Cloudflare 账号信息更新 `wrangler.toml`：

1. 从 Cloudflare 控制台获取你的账号 ID（在右侧边栏中）
2. 用你的账号 ID 替换 `wrangler.toml` 中的 `account_id` 值
3. 如果你使用自定义域名，保留 `workers_dev = false` 并更新 `routes` 部分
4. 如果你部署到 `*.workers.dev`，设置 `workers_dev = true` 并移除 `routes` 部分

#### 第 2 步：创建 KV 命名空间

为数据存储创建一个 KV 命名空间：

```bash
npx wrangler kv:namespace create STORAGE
```

该命令会返回一个命名空间 ID。复制此 ID，并替换 `wrangler.toml` 中 `[[kv_namespaces]]` 部分（第 14 行）的 `id` 值。

**注意：** 如果你想不通过在本地运行 Wrangler 就进行部署（例如在 CI/CD 中），你需要：
1. 在 Cloudflare 控制台手动创建 KV 命名空间
2. 在你 fork 的仓库中更新 `wrangler.toml` 里的 `account_id` 和 `id` 值

#### 第 3 步：构建并部署

构建并部署 API：

```bash
# 构建 API
pnpm api:build

# 部署到 Cloudflare Workers
pnpm api:deploy
```

API 将被部署到你配置的域名或 `*.workers.dev` 子域名。

#### 速率限制（可选）

速率限制绑定需要在 Cloudflare 控制台中进行设置。基础部署可以跳过此步，或稍后在 Workers 控制台的「Rate limiting」部分中进行配置。

#### 环境变量

##### 构建时变量（用于文档）

这些变量控制构建文档站点时包含的内容：

- `FMHY_BUILD_NSFW` - 启用 NSFW 侧边栏条目（实验性）
- `FMHY_BUILD_API` - 为反馈系统启用 API 组件

##### 运行时变量（用于 API Worker）

这些变量由部署后的 Cloudflare Worker API 使用：

- `WEBHOOK_URL` - 用于发布反馈消息的 Discord webhook URL（API 反馈功能必需）

#### 故障排查

1. 如果遇到 Node.js 版本问题，请确认你使用的是 Node.js 21+
2. 对于与 pnpm 相关的问题，请确认你使用的是 pnpm 9+
3. 如果遇到构建问题，尝试清除缓存：
    ```bash
    # Linux
    rm -rf docs/.vitepress/cache

    # PowerShell
    rm -r -fo docs/.vitepress/cache
    ```

### 反向代理

你应该可以使用任意反向代理来托管这个 vitepress 站点，不过在仓库中可以找到适用于 nginx 服务器的合理配置[这里](https://github.com/fmhy/edit/blob/main/.github/assets/nginx.conf)