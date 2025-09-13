import React, { useState } from 'react';
import { ethers } from 'ethers';
import { ShoppingCart, Tag, Send, Eye } from 'lucide-react';

export interface NFTItem {
  tokenId: string;
  seller: string;
  owner: string;
  price: string;
  sold: boolean;
  listed: boolean;
  tokenURI?: string;
  name?: string;
  description?: string;
  image?: string;
}

interface NFTCardProps {
  nft: NFTItem;
  currentAccount: string;
  onBuy?: (tokenId: string, price: string) => Promise<void>;
  onResell?: (tokenId: string, price: string) => Promise<void>;
  onTransfer?: (tokenId: string, to: string) => Promise<void>;
  showActions?: boolean;
}

const NFTCard: React.FC<NFTCardProps> = ({
  nft,
  currentAccount,
  onBuy,
  onResell,
  onTransfer,
  showActions = true
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [showResellForm, setShowResellForm] = useState(false);
  const [showTransferForm, setShowTransferForm] = useState(false);
  const [resellPrice, setResellPrice] = useState('');
  const [transferAddress, setTransferAddress] = useState('');
  const [showDetails, setShowDetails] = useState(false);

  const isOwner = nft.owner.toLowerCase() === currentAccount.toLowerCase();
  const isSeller = nft.seller.toLowerCase() === currentAccount.toLowerCase();
  const canBuy = nft.listed && !nft.sold && !isOwner && !isSeller;
  const canResell = isOwner && !nft.listed;
  const canTransfer = isOwner && !nft.listed;

  const handleBuy = async () => {
    if (!onBuy) return;
    setIsLoading(true);
    try {
      await onBuy(nft.tokenId, nft.price);
    } catch (error) {
      console.error('购买失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResell = async () => {
    if (!onResell || !resellPrice) return;
    setIsLoading(true);
    try {
      await onResell(nft.tokenId, resellPrice);
      setShowResellForm(false);
      setResellPrice('');
    } catch (error) {
      console.error('重新上架失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTransfer = async () => {
    if (!onTransfer || !transferAddress) return;
    setIsLoading(true);
    try {
      await onTransfer(nft.tokenId, transferAddress);
      setShowTransferForm(false);
      setTransferAddress('');
    } catch (error) {
      console.error('转让失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="card" style={{ position: 'relative', overflow: 'hidden' }}>
      {/* NFT图片 */}
      <div style={{
        width: '100%',
        height: '250px',
        background: nft.image ? `url(${nft.image})` : 'linear-gradient(45deg, #f0f0f0, #e0e0e0)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        borderRadius: '8px',
        marginBottom: '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#666',
        fontSize: '14px'
      }}>
        {!nft.image && 'NFT 图片'}
      </div>

      {/* NFT信息 */}
      <div style={{ marginBottom: '16px' }}>
        <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: '600' }}>
          {nft.name || `NFT #${nft.tokenId}`}
        </h3>
        
        {nft.description && (
          <p style={{ 
            margin: '0 0 12px 0', 
            color: '#666', 
            fontSize: '14px',
            display: showDetails ? 'block' : '-webkit-box',
            WebkitLineClamp: showDetails ? 'none' : 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}>
            {nft.description}
          </p>
        )}
        
        {nft.description && nft.description.length > 100 && (
          <button
            onClick={() => setShowDetails(!showDetails)}
            style={{
              background: 'none',
              border: 'none',
              color: '#667eea',
              cursor: 'pointer',
              fontSize: '12px',
              padding: 0,
              marginBottom: '12px'
            }}
          >
            <Eye size={12} style={{ marginRight: '4px' }} />
            {showDetails ? '收起' : '查看更多'}
          </button>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#667eea' }}>
            {ethers.formatEther(nft.price)} ETH
          </span>
          
          <div style={{ fontSize: '12px', color: '#666' }}>
            <div>Token ID: #{nft.tokenId}</div>
            {nft.listed && <div style={{ color: '#28a745', fontWeight: '600' }}>在售</div>}
            {nft.sold && <div style={{ color: '#dc3545', fontWeight: '600' }}>已售</div>}
            {!nft.listed && !nft.sold && <div style={{ color: '#6c757d' }}>未上架</div>}
          </div>
        </div>
      </div>

      {/* 操作按钮 */}
      {showActions && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {canBuy && (
            <button
              className="btn btn-success"
              onClick={handleBuy}
              disabled={isLoading}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              <ShoppingCart size={16} />
              {isLoading ? '购买中...' : '购买'}
            </button>
          )}

          {canResell && !showResellForm && (
            <button
              className="btn btn-primary"
              onClick={() => setShowResellForm(true)}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              <Tag size={16} />
              重新上架
            </button>
          )}

          {canTransfer && !showTransferForm && (
            <button
              className="btn btn-secondary"
              onClick={() => setShowTransferForm(true)}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              <Send size={16} />
              转让
            </button>
          )}

          {/* 重新上架表单 */}
          {showResellForm && (
            <div style={{ padding: '16px', background: '#f8f9fa', borderRadius: '8px', marginTop: '8px' }}>
              <div className="form-group">
                <label className="form-label">重新上架价格 (ETH)</label>
                <input
                  type="number"
                  step="0.001"
                  className="form-input"
                  value={resellPrice}
                  onChange={(e) => setResellPrice(e.target.value)}
                  placeholder="输入价格"
                />
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  className="btn btn-success"
                  onClick={handleResell}
                  disabled={isLoading || !resellPrice}
                  style={{ flex: 1 }}
                >
                  {isLoading ? '上架中...' : '确认上架'}
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowResellForm(false);
                    setResellPrice('');
                  }}
                  style={{ flex: 1 }}
                >
                  取消
                </button>
              </div>
            </div>
          )}

          {/* 转让表单 */}
          {showTransferForm && (
            <div style={{ padding: '16px', background: '#f8f9fa', borderRadius: '8px', marginTop: '8px' }}>
              <div className="form-group">
                <label className="form-label">接收地址</label>
                <input
                  type="text"
                  className="form-input"
                  value={transferAddress}
                  onChange={(e) => setTransferAddress(e.target.value)}
                  placeholder="0x..."
                />
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  className="btn btn-success"
                  onClick={handleTransfer}
                  disabled={isLoading || !transferAddress}
                  style={{ flex: 1 }}
                >
                  {isLoading ? '转让中...' : '确认转让'}
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowTransferForm(false);
                    setTransferAddress('');
                  }}
                  style={{ flex: 1 }}
                >
                  取消
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NFTCard;