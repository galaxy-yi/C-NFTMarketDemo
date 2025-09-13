import React, { useState } from 'react';
import { ethers } from 'ethers';
import { useWeb3 } from '../context/Web3Context';
import { Plus, Upload, Eye, EyeOff } from 'lucide-react';

const CreateNFT: React.FC = () => {
  const { contract, account, isConnected } = useWeb3();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image: '',
    price: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setFormData(prev => ({
          ...prev,
          image: event.target?.result as string
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const createNFT = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!contract || !account) {
      setError('请先连接钱包');
      return;
    }

    if (!formData.name || !formData.description || !formData.price) {
      setError('请填写所有必填字段');
      return;
    }

    if (parseFloat(formData.price) <= 0) {
      setError('价格必须大于0');
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // 创建元数据
      const metadata = {
        name: formData.name,
        description: formData.description,
        image: formData.image || 'https://via.placeholder.com/400x400?text=NFT'
      };

      // 将元数据转换为base64编码的data URI
      const tokenURI = `data:application/json;base64,${btoa(JSON.stringify(metadata))}`;

      // 获取上架费用
      const listingPrice = await contract.getListingPrice();
      const price = ethers.parseEther(formData.price);

      // 创建NFT
      const transaction = await contract.createToken(tokenURI, price, {
        value: listingPrice
      });

      await transaction.wait();

      setSuccess(`NFT创建成功！交易哈希: ${transaction.hash}`);
      
      // 重置表单
      setFormData({
        name: '',
        description: '',
        image: '',
        price: ''
      });
      
    } catch (err: any) {
      console.error('创建NFT失败:', err);
      setError(err.message || '创建失败');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isConnected) {
    return (
      <div className="container" style={{ padding: '40px 20px', textAlign: 'center' }}>
        <div className="card">
          <h2 style={{ marginBottom: '16px', color: '#667eea' }}>连接钱包</h2>
          <p style={{ color: '#666', marginBottom: '24px' }}>
            请先连接您的钱包以创建NFT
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

  return (
    <div className="container" style={{ padding: '40px 20px' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Plus size={32} color="#667eea" />
            创建 NFT
          </h1>
          <p style={{ margin: 0, color: '#666' }}>
            创建您的独特数字艺术品并在市场上出售
          </p>
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: '24px' }}>
            {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success" style={{ marginBottom: '24px' }}>
            {success}
          </div>
        )}

        <div className="grid grid-2" style={{ gap: '32px' }}>
          {/* 表单 */}
          <div className="card">
            <h3 style={{ marginBottom: '24px' }}>NFT 信息</h3>
            
            <form onSubmit={createNFT}>
              <div className="form-group">
                <label className="form-label">名称 *</label>
                <input
                  type="text"
                  name="name"
                  className="form-input"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="输入NFT名称"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">描述 *</label>
                <textarea
                  name="description"
                  className="form-textarea"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="描述您的NFT..."
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">图片</label>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    style={{ display: 'none' }}
                    id="image-upload"
                  />
                  <label
                    htmlFor="image-upload"
                    className="btn btn-secondary"
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
                  >
                    <Upload size={16} />
                    上传图片
                  </label>
                  <span style={{ fontSize: '14px', color: '#666' }}>
                    或输入图片URL
                  </span>
                </div>
                <input
                  type="url"
                  name="image"
                  className="form-input"
                  value={formData.image}
                  onChange={handleInputChange}
                  placeholder="https://example.com/image.jpg"
                  style={{ marginTop: '8px' }}
                />
              </div>

              <div className="form-group">
                <label className="form-label">价格 (ETH) *</label>
                <input
                  type="number"
                  step="0.001"
                  name="price"
                  className="form-input"
                  value={formData.price}
                  onChange={handleInputChange}
                  placeholder="0.1"
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={isLoading}
                style={{ width: '100%', marginTop: '16px' }}
              >
                {isLoading ? '创建中...' : '创建 NFT'}
              </button>
            </form>
          </div>

          {/* 预览 */}
          <div className="card">
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '24px'
            }}>
              <h3 style={{ margin: 0 }}>预览</h3>
              <button
                className="btn btn-secondary"
                onClick={() => setShowPreview(!showPreview)}
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                {showPreview ? <EyeOff size={16} /> : <Eye size={16} />}
                {showPreview ? '隐藏' : '显示'}
              </button>
            </div>

            {showPreview && (
              <div>
                {/* NFT预览卡片 */}
                <div style={{
                  border: '2px dashed #e1e5e9',
                  borderRadius: '12px',
                  padding: '16px',
                  background: '#f8f9fa'
                }}>
                  {/* 图片预览 */}
                  <div style={{
                    width: '100%',
                    height: '200px',
                    background: formData.image 
                      ? `url(${formData.image})` 
                      : 'linear-gradient(45deg, #f0f0f0, #e0e0e0)',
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
                    {!formData.image && '图片预览'}
                  </div>

                  {/* 信息预览 */}
                  <h4 style={{ margin: '0 0 8px 0', fontSize: '18px' }}>
                    {formData.name || '未命名NFT'}
                  </h4>
                  
                  <p style={{ 
                    margin: '0 0 12px 0', 
                    color: '#666', 
                    fontSize: '14px',
                    minHeight: '40px'
                  }}>
                    {formData.description || '暂无描述'}
                  </p>

                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#667eea' }}>
                      {formData.price ? `${formData.price} ETH` : '0 ETH'}
                    </span>
                    <span style={{ fontSize: '12px', color: '#28a745', fontWeight: '600' }}>
                      即将上架
                    </span>
                  </div>
                </div>

                <div style={{
                  marginTop: '16px',
                  padding: '12px',
                  background: '#fff3cd',
                  border: '1px solid #ffeaa7',
                  borderRadius: '8px',
                  fontSize: '14px',
                  color: '#856404'
                }}>
                  <strong>提示：</strong> 创建NFT需要支付上架费用（约0.025 ETH）
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateNFT;