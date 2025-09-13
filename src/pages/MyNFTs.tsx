import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { useWeb3 } from '../context/Web3Context';
import NFTCard, { NFTItem } from '../components/NFTCard';
import { User, RefreshCw, Package } from 'lucide-react';

const MyNFTs: React.FC = () => {
  const { contract, account, isConnected } = useWeb3();
  const [myNFTs, setMyNFTs] = useState<NFTItem[]>([]);
  const [listedNFTs, setListedNFTs] = useState<NFTItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'owned' | 'listed'>('owned');

  const loadMyNFTs = async () => {
    if (!contract || !account) {
      setError('合约或账户未连接');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // 获取我拥有的NFT
      const ownedItems = await contract.fetchMyNFTs();
      const ownedNFTs: NFTItem[] = [];

      for (const item of ownedItems) {
        try {
          const tokenURI = await contract.tokenURI(item.tokenId);
          let metadata = { name: '', description: '', image: '' };
          
          if (tokenURI.startsWith('data:application/json;base64,')) {
            const json = atob(tokenURI.substring(29));
            metadata = JSON.parse(json);
          } else if (tokenURI.startsWith('http')) {
            const response = await fetch(tokenURI);
            metadata = await response.json();
          } else {
            metadata = JSON.parse(tokenURI);
          }

          ownedNFTs.push({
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
          ownedNFTs.push({
            tokenId: item.tokenId.toString(),
            seller: item.seller,
            owner: item.owner,
            price: item.price.toString(),
            sold: item.sold,
            listed: item.listed
          });
        }
      }

      // 获取我上架的NFT
      const listedItems = await contract.fetchItemsListed();
      const listedNFTs: NFTItem[] = [];

      for (const item of listedItems) {
        try {
          const tokenURI = await contract.tokenURI(item.tokenId);
          let metadata = { name: '', description: '', image: '' };
          
          if (tokenURI.startsWith('data:application/json;base64,')) {
            const json = atob(tokenURI.substring(29));
            metadata = JSON.parse(json);
          } else if (tokenURI.startsWith('http')) {
            const response = await fetch(tokenURI);
            metadata = await response.json();
          } else {
            metadata = JSON.parse(tokenURI);
          }

          listedNFTs.push({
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
          listedNFTs.push({
            tokenId: item.tokenId.toString(),
            seller: item.seller,
            owner: item.owner,
            price: item.price.toString(),
            sold: item.sold,
            listed: item.listed
          });
        }
      }

      setMyNFTs(ownedNFTs);
      setListedNFTs(listedNFTs);
    } catch (err: any) {
      console.error('加载我的NFT失败:', err);
      setError(err.message || '加载失败');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResell = async (tokenId: string, price: string) => {
    if (!contract || !account) {
      throw new Error('合约或账户未连接');
    }

    try {
      const listingPrice = await contract.getListingPrice();
      const priceInWei = ethers.parseEther(price);
      
      const transaction = await contract.resellToken(tokenId, priceInWei, {
        value: listingPrice
      });
      
      await transaction.wait();
      
      // 重新加载NFT
      await loadMyNFTs();
      
      alert('重新上架成功!');
    } catch (error: any) {
      console.error('重新上架失败:', error);
      throw new Error(error.message || '重新上架失败');
    }
  };

  const handleTransfer = async (tokenId: string, to: string) => {
    if (!contract || !account) {
      throw new Error('合约或账户未连接');
    }

    try {
      const transaction = await contract.transferNFT(to, tokenId);
      await transaction.wait();
      
      // 重新加载NFT
      await loadMyNFTs();
      
      alert('转让成功!');
    } catch (error: any) {
      console.error('转让失败:', error);
      throw new Error(error.message || '转让失败');
    }
  };

  useEffect(() => {
    if (contract && isConnected && account) {
      loadMyNFTs();
    }
  }, [contract, isConnected, account]);

  if (!isConnected) {
    return (
      <div className="container" style={{ padding: '40px 20px', textAlign: 'center' }}>
        <div className="card">
          <h2 style={{ marginBottom: '16px', color: '#667eea' }}>连接钱包</h2>
          <p style={{ color: '#666', marginBottom: '24px' }}>
            请先连接您的钱包以查看您的NFT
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
            请先部署智能合约
          </p>
        </div>
      </div>
    );
  }

  const currentNFTs = activeTab === 'owned' ? myNFTs : listedNFTs;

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
            <User size={32} color="#667eea" />
            我的 NFT
          </h1>
          <p style={{ margin: 0, color: '#666' }}>
            管理您拥有和上架的NFT
          </p>
        </div>
        
        <button
          className="btn btn-primary"
          onClick={loadMyNFTs}
          disabled={isLoading}
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <RefreshCw size={16} className={isLoading ? 'spinner' : ''} />
          刷新
        </button>
      </div>

      {/* 标签页 */}
      <div style={{
        display: 'flex',
        gap: '16px',
        marginBottom: '32px',
        borderBottom: '2px solid #f0f0f0'
      }}>
        <button
          className={`btn ${activeTab === 'owned' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('owned')}
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px',
            borderRadius: '8px 8px 0 0'
          }}
        >
          <Package size={16} />
          拥有的NFT ({myNFTs.length})
        </button>
        
        <button
          className={`btn ${activeTab === 'listed' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('listed')}
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px',
            borderRadius: '8px 8px 0 0'
          }}
        >
          <Package size={16} />
          上架的NFT ({listedNFTs.length})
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
      ) : currentNFTs.length === 0 ? (
        <div className="card text-center">
          <h3 style={{ marginBottom: '16px', color: '#666' }}>
            {activeTab === 'owned' ? '您还没有NFT' : '您还没有上架任何NFT'}
          </h3>
          <p style={{ color: '#999', marginBottom: '24px' }}>
            {activeTab === 'owned' 
              ? '去市场购买一些NFT，或者创建您自己的NFT！' 
              : '去创建一些NFT并上架销售吧！'
            }
          </p>
        </div>
      ) : (
        <>
          <div style={{ marginBottom: '24px', color: '#666' }}>
            {activeTab === 'owned' ? '拥有' : '上架'} {currentNFTs.length} 个NFT
          </div>
          
          <div className="grid grid-3">
            {currentNFTs.map((nft) => (
              <NFTCard
                key={nft.tokenId}
                nft={nft}
                currentAccount={account || ''}
                onResell={handleResell}
                onTransfer={handleTransfer}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default MyNFTs;