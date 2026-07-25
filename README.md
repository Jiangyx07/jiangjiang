# 文游（文字互动）MVP 示例

技术栈：
- Next.js (TypeScript)
- Supabase (Auth + Postgres + Storage)
- Stripe (Checkout + Webhook)

核心功能：
- 用户注册/登录（Supabase Auth）
- 文字互动播放器（基于 JSON 的分支引擎）
- 用户进度保存（Supabase）
- 付费章节 / 内购（Stripe Checkout + Webhook）

快速开始：
1. 创建 Supabase 项目（https://app.supabase.com）并记录：
   - SUPABASE_URL
   - SUPABASE_ANON_KEY
   - SUPABASE_SERVICE_ROLE_KEY

2. 在 Supabase SQL Editor 运行 `db/schema.sql` 中的建表脚本。

3. 在 Stripe 创建产品（用于章节/道具），记录：
   - STRIPE_SECRET_KEY
   - STRIPE_PUBLISHABLE_KEY
   - STRIPE_WEBHOOK_SECRET（用于本地接收 Webhook，可用 stripe CLI 转发）

4. 复制 `.env.example` 为 `.env.local` 并填入你的密钥与域名。

5. 安装并启动：
   - npm install
   - npm run dev

6. 在浏览器打开 http://localhost:3000 并注册用户，访问示例故事并尝试付费解锁路径。

注意和下一步建议：
- 本示例用的是简化的 JSON 故事结构（public/stories/story1.json）。实际可引入 Ink/inkjs 或 Twine 导出的结构以扩展表达能力。
- 上线时请把 Stripe webhook 的 secret 放到环境变量并在部署时配置托管 webhook endpoint。
