import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { useWeb3 } from '../context/Web3Context';
import NFTCard, { NFTItem } from '../components/NFTCard';
import { ShoppingBag, RefreshCw } from 'lucide-react';

const Marketplace: React.FC = () => {
  const { contract, account, isConnected } = useWeb3();
  const [nfts, setNfts] = useState<NFTItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMarketItems = async () => {
    if (!contract) {
      setError('合约未连接');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const items = await contract.fetchMarketItems();
      const formattedItems: NFTItem[] = [];

      for (const item of items) {
        try {
          // 获取token URI
          const tokenURI = await contract.tokenURI(item.tokenId);
          let metadata = { name: '', description: '', image: '' };
          
          // 尝试解析metadata
          if (tokenURI.startsWith('data:application/json;base64,')) {
            const json = atob(tokenURI.substring(29));
            metadata = JSON.parse(json);
          } else if (tokenURI.startsWith('http')) {
            const response = await fetch(tokenURI);
            metadata = await response.json();
          } else {
            // 假设是JSON字符串
            metadata = JSON.parse(tokenURI);
          }

          formattedItems.push({
            tokenId: item.tokenId.toString(),
            seller: item.seller,
            owner: item.owner,
            price: item.price.toString(),
            sold: item.sold,
            listed: item.listed,
            tokenURI,
            name: metadata.name,
            description: metadata.description,
            image: metadata.image
          });
        } catch (metadataError) {
          console.error(`获取NFT #${item.tokenId}元数据失败:`, metadataError);
          // 即使元数据获取失败，也显示基本信息
          formattedItems.push({
            tokenId: item.tokenId.toString(),
            seller: item.seller,
            owner: item.owner,
            price: item.price.toString(),
            sold: item.sold,
            listed: item.listed
          });
        }
      }

      setNfts(formattedItems);
    } catch (err: any) {
      console.error('加载市场物品失败:', err);
      setError(err.message || '加载失败');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBuy = async (tokenId: string, price: string) => {
    if (!contract || !account) {
      throw new Error('合约或账户未连接');
    }

    try {
      const transaction = await contract.createMarketSale(tokenId, {
        value: price
      });
      
      await transaction.wait();
      
      // 重新加载市场物品
      await loadMarketItems();
      
      alert('购买成功!');
    } catch (error: any) {
      console.error('购买失败:', error);
      throw new Error(error.message || '购买失败');
    }
  };

  useEffect(() => {
    if (contract && isConnected) {
      loadMarketItems();
    }
  }, [contract, isConnected]);

  if (!isConnected) {
    return (
      <div className="container" style={{ padding: '40px 20px', textAlign: 'center' }}>
        <div className="card">
          <h2 style={{ marginBottom: '16px', color: '#667eea' }}>连接钱包</h2>
          <p style={{ color: '#666', marginBottom: '24px' }}>
            请先连接您的钱包以查看NFT市场
          </p>
        </div>
      </div>
    );
  }

  if (!contract) {
    return (
      <div className="container" style={{ padding: '40px 20px', textAlign: 'center' }}>
        <div className="card">
          <h2 style={{ marginBottom: '16px', color: '#dc3545' }}>合约未部署</h2>
          <p style={{ color: '#666', marginBottom: '24px' }}>
            请先部署智能合约。运行以下命令：
          </p>
          <div style={{
            background: '#f8f9fa',
            padding: '16px',
            borderRadius: '8px',
            fontFamily: 'monospace',
            fontSize: '14px',
            textAlign: 'left'
          }}>
            <div>npm install</div>
            <div>npx hardhat node</div>
            <div>npx hardhat run scripts/deploy.js --network localhost</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '40px 20px' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '32px'
      }}>
        <div>
          <h1 style={{ margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <ShoppingBag size={32} color="#667eea" />
            NFT 市场
          </h1>
          <p style={{ margin: 0, color: '#666' }}>
            发现和购买独特的数字艺术品
          </p>
        </div>
        
        <button
          className="btn btn-primary"
          onClick={loadMarketItems}
          disabled={isLoading}
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <RefreshCw size={16} className={isLoading ? 'spinner' : ''} />
          刷新
        </button>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: '24px' }}>
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="loading">
          <div className="spinner"></div>
        </div>
      ) : nfts.length === 0 ? (
        <div className="card text-center">
          <h3 style={{ marginBottom: '16px', color: '#666' }}>暂无NFT在售</h3>
          <p style={{ color: '#999', marginBottom: '24px' }}>
            市场上还没有NFT在售，去创建一个吧！
          </p>
        </div>
      ) : (
        <>
          <div style={{ marginBottom: '24px', color: '#666' }}>
            找到 {nfts.length} 个NFT
          </div>
          
          <div className="grid grid-3">
            {nfts.map((nft) => (
              <NFTCard
                key={nft.tokenId}
                nft={nft}
                currentAccount={account || ''}
                onBuy={handleBuy}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Marketplace;