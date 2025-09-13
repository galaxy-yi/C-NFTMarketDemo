import React from 'react';
import { useWeb3 } from '../context/Web3Context';
import { Wallet, ShoppingBag, Plus, User } from 'lucide-react';

interface NavbarProps {
  currentPage: string;
  onPageChange: (page: string) => void;
}

const Navbar: React.FC<NavbarProps> = ({ currentPage, onPageChange }) => {
  const { account, isConnected, isLoading, connectWallet, disconnectWallet } = useWeb3();

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <nav style={{
      background: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(10px)',
      padding: '16px 0',
      borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
      position: 'sticky',
      top: 0,
      zIndex: 1000
    }}>
      <div className="container" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          <h1 style={{
            fontSize: '24px',
            fontWeight: 'bold',
            color: '#667eea',
            margin: 0
          }}>
            NFT Market
          </h1>
          
          <div style={{ display: 'flex', gap: '24px' }}>
            <button
              className={`btn ${currentPage === 'marketplace' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => onPageChange('marketplace')}
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <ShoppingBag size={18} />
              市场
            </button>
            
            <button
              className={`btn ${currentPage === 'create' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => onPageChange('create')}
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Plus size={18} />
              创建NFT
            </button>
            
            <button
              className={`btn ${currentPage === 'my-nfts' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => onPageChange('my-nfts')}
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <User size={18} />
              我的NFT
            </button>
          </div>
        </div>

        <div>
          {!isConnected ? (
            <button
              className="btn btn-primary"
              onClick={connectWallet}
              disabled={isLoading}
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Wallet size={18} />
              {isLoading ? '连接中...' : '连接钱包'}
            </button>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{
                background: '#f8f9fa',
                padding: '8px 16px',
                borderRadius: '8px',
                fontSize: '14px',
                fontFamily: 'monospace'
              }}>
                {formatAddress(account!)}
              </span>
              <button
                className="btn btn-secondary"
                onClick={disconnectWallet}
                style={{ fontSize: '14px', padding: '8px 16px' }}
              >
                断开连接
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;