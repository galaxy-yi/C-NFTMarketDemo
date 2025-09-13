import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ethers } from 'ethers';
import detectEthereumProvider from '@metamask/detect-provider';

interface Web3ContextType {
  account: string | null;
  provider: ethers.BrowserProvider | null;
  signer: ethers.JsonRpcSigner | null;
  contract: ethers.Contract | null;
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined);

export const useWeb3 = () => {
  const context = useContext(Web3Context);
  if (context === undefined) {
    throw new Error('useWeb3 must be used within a Web3Provider');
  }
  return context;
};

interface Web3ProviderProps {
  children: ReactNode;
}

export const Web3Provider: React.FC<Web3ProviderProps> = ({ children }) => {
  const [account, setAccount] = useState<string | null>(null);
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
  const [signer, setSigner] = useState<ethers.JsonRpcSigner | null>(null);
  const [contract, setContract] = useState<ethers.Contract | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const connectWallet = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const ethereumProvider = await detectEthereumProvider();
      if (!ethereumProvider) {
        throw new Error('请安装 MetaMask!');
      }

      const web3Provider = new ethers.BrowserProvider(ethereumProvider as any);
      await web3Provider.send('eth_requestAccounts', []);
      
      const web3Signer = await web3Provider.getSigner();
      const address = await web3Signer.getAddress();

      // 尝试加载合约
      try {
        const contractAddress = await import('../contracts/contract-address.json');
        const contractABI = await import('../contracts/NFTMarket.json');
        
        const nftContract = new ethers.Contract(
          contractAddress.NFTMarket,
          contractABI.abi,
          web3Signer
        );

        setContract(nftContract);
      } catch (contractError) {
        console.warn('合约未部署或配置文件不存在:', contractError);
      }

      setProvider(web3Provider);
      setSigner(web3Signer);
      setAccount(address);
      setIsConnected(true);

      // 监听账户变化
      if (ethereumProvider && (ethereumProvider as any).on) {
        (ethereumProvider as any).on('accountsChanged', (accounts: string[]) => {
          if (accounts.length === 0) {
            disconnectWallet();
          } else {
            setAccount(accounts[0]);
          }
        });

        (ethereumProvider as any).on('chainChanged', () => {
          window.location.reload();
        });
      }
    } catch (err: any) {
      setError(err.message || '连接钱包失败');
      console.error('连接钱包错误:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const disconnectWallet = () => {
    setAccount(null);
    setProvider(null);
    setSigner(null);
    setContract(null);
    setIsConnected(false);
    setError(null);
  };

  useEffect(() => {
    // 检查是否已经连接
    const checkConnection = async () => {
      const ethereumProvider = await detectEthereumProvider();
      if (ethereumProvider) {
        try {
          const web3Provider = new ethers.BrowserProvider(ethereumProvider as any);
          const accounts = await web3Provider.listAccounts();
          if (accounts.length > 0) {
            await connectWallet();
          }
        } catch (err) {
          console.log('自动连接失败:', err);
        }
      }
    };

    checkConnection();
  }, []);

  const value: Web3ContextType = {
    account,
    provider,
    signer,
    contract,
    isConnected,
    isLoading,
    error,
    connectWallet,
    disconnectWallet,
  };

  return <Web3Context.Provider value={value}>{children}</Web3Context.Provider>;
};