# NFT Market Demo

一个基于以太坊的去中心化NFT市场演示项目，支持NFT的创建、上架、购买和转让功能。

## 功能特性

- 🎨 **NFT创建**: 铸造独特的数字艺术品
- 🏪 **市场交易**: 浏览和购买NFT
- 💰 **重新上架**: 将拥有的NFT重新上架销售
- 🔄 **NFT转让**: 将NFT转让给其他用户
- 👛 **钱包集成**: 支持MetaMask钱包连接
- 📱 **响应式设计**: 现代化的用户界面

## 技术栈

### 前端
- React 18 + TypeScript
- Vite (构建工具)
- Ethers.js (Web3库)
- Lucide React (图标库)

### 智能合约
- Solidity ^0.8.19
- OpenZeppelin (安全的合约库)
- Hardhat (开发框架)

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 启动本地区块链

```bash
npx hardhat node
```

这将启动一个本地的以太坊网络，并提供测试账户。

### 3. 部署智能合约

在新的终端窗口中运行：

```bash
npx hardhat run scripts/deploy.js --network localhost
```

### 4. 启动前端应用

```bash
npm run dev
```

应用将在 `http://localhost:3000` 启动。

### 5. 配置MetaMask

1. 安装MetaMask浏览器扩展
2. 添加本地网络：
   - 网络名称: Localhost 8545
   - RPC URL: http://127.0.0.1:8545
   - 链ID: 1337
   - 货币符号: ETH
3. 导入测试账户（使用Hardhat提供的私钥）

## 项目结构

```
C-NFTMarketDemo/
├── contracts/              # 智能合约
│   └── NFTMarket.sol       # 主要的NFT市场合约
├── scripts/                # 部署脚本
│   └── deploy.js          # 合约部署脚本
├── src/                   # 前端源码
│   ├── components/        # React组件
│   │   ├── Navbar.tsx     # 导航栏
│   │   └── NFTCard.tsx    # NFT卡片
│   ├── context/           # React上下文
│   │   └── Web3Context.tsx # Web3状态管理
│   ├── pages/             # 页面组件
│   │   ├── Marketplace.tsx # 市场页面
│   │   ├── CreateNFT.tsx  # 创建NFT页面
│   │   └── MyNFTs.tsx     # 我的NFT页面
│   ├── contracts/         # 合约ABI和地址（部署后生成）
│   ├── App.tsx           # 主应用组件
│   ├── main.tsx          # 应用入口
│   └── index.css         # 全局样式
├── hardhat.config.js     # Hardhat配置
├── vite.config.ts        # Vite配置
└── package.json          # 项目依赖
```

## 智能合约功能

### NFTMarket.sol

主要功能包括：

- `createToken()`: 创建新的NFT并上架
- `createMarketSale()`: 购买NFT
- `resellToken()`: 重新上架NFT
- `transferNFT()`: 转让NFT
- `fetchMarketItems()`: 获取市场上的NFT
- `fetchMyNFTs()`: 获取用户拥有的NFT
- `fetchItemsListed()`: 获取用户上架的NFT

## 使用说明

### 创建NFT

1. 点击"创建NFT"页面
2. 填写NFT名称和描述
3. 上传图片或提供图片URL
4. 设置销售价格
5. 点击"创建NFT"并确认交易

### 购买NFT

1. 在"市场"页面浏览可用的NFT
2. 点击想要购买的NFT的"购买"按钮
3. 确认交易并支付

### 重新上架

1. 在"我的NFT"页面查看拥有的NFT
2. 点击"重新上架"按钮
3. 设置新的价格
4. 确认交易

### 转让NFT

1. 在"我的NFT"页面选择要转让的NFT
2. 点击"转让"按钮
3. 输入接收方地址
4. 确认交易

## 注意事项

- 创建和重新上架NFT需要支付上架费用（默认0.025 ETH）
- 确保MetaMask连接到正确的网络
- 交易需要足够的ETH来支付Gas费用
- 本项目仅用于演示目的，请勿在主网使用

## 开发命令

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建项目
npm run build

# 预览构建结果
npm run preview

# 编译智能合约
npm run compile

# 部署合约
npm run deploy

# 运行测试
npm run test
```

## 许可证

MIT License