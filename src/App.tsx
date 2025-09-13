import React, { useState } from 'react';
import { Web3Provider, useWeb3 } from './context/Web3Context';
import Navbar from './components/Navbar';
import Marketplace from './pages/Marketplace';
import CreateNFT from './pages/CreateNFT';
import MyNFTs from './pages/MyNFTs';
import { AlertCircle } from 'lucide-react';

type PageType = 'marketplace' | 'create' | 'my-nfts';

const AppContent: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<PageType>('marketplace');
  const { error } = useWeb3();

  const renderPage = () => {
    switch (currentPage) {
      case 'marketplace':
        return <Marketplace />;
      case 'create':
        return <CreateNFT />;
      case 'my-nfts':
        return <MyNFTs />;
      default:
        return <Marketplace />;
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar currentPage={currentPage} onPageChange={setCurrentPage} />
      
      {error && (
        <div className="container" style={{ padding: '20px' }}>
          <div className="alert alert-error" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <AlertCircle size={20} />
            <div>
              <strong>连接错误:</strong> {error}
            </div>
          </div>
        </div>
      )}
      
      <main style={{ flex: 1 }}>
        {renderPage()}
      </main>
      
      <footer style={{
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
        padding: '24px 0',
        borderTop: '1px solid rgba(255, 255, 255, 0.2)',
        marginTop: '40px'
      }}>
        <div className="container" style={{
          textAlign: 'center',
          color: '#666'
        }}>
          <p style={{ margin: '0 0 8px 0' }}>
            NFT Market Demo - 基于以太坊的去中心化NFT市场
          </p>
          <p style={{ margin: 0, fontSize: '14px' }}>
            支持NFT创建、上架、购买和转让功能
          </p>
        </div>
      </footer>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Web3Provider>
      <AppContent />
    </Web3Provider>
  );
};

export default App;