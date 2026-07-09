import { useState, useEffect } from 'react';
import { AlertTriangle, Package } from 'lucide-react';
import stockService from '../services/stockService';

const LowStockAlert = () => {
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLowStockProducts();
  }, []);

  const fetchLowStockProducts = async () => {
    try {
      const response = await stockService.getLowStockProducts();
      const data = Array.isArray(response) ? response : (response?.data || []);
      setLowStockProducts(data);
    } catch (error) {
      console.error('Failed to fetch low stock products:', error);
      setLowStockProducts([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-full"></div>
        </div>
      </div>
    );
  }

  if (lowStockProducts.length === 0) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-6">
        <div className="flex items-center gap-3">
          <Package size={24} className="text-green-600" />
          <div>
            <h3 className="font-semibold text-green-800">All Stock Levels Good</h3>
            <p className="text-sm text-green-600">No products are running low on inventory</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <AlertTriangle size={24} className="text-orange-500" />
          <div>
            <h3 className="font-bold text-gray-800">Low Stock Alert</h3>
            <p className="text-sm text-gray-600">{lowStockProducts.length} product(s) need restocking</p>
          </div>
        </div>
      </div>

      <div className="divide-y divide-gray-200">
        {lowStockProducts.map((product) => (
          <div key={product._id} className="p-4 hover:bg-gray-50 transition">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {product.imageUrl && (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-12 h-12 object-cover rounded"
                  />
                )}
                <div>
                  <h4 className="font-semibold text-gray-800">{product.name}</h4>
                  <p className="text-sm text-gray-600">
                    Stock: <span className="font-bold text-orange-600">{product.stock}</span> /
                    Threshold: {product.lowStockThreshold}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="inline-block px-3 py-1 bg-orange-100 text-orange-700 text-xs font-semibold rounded-full">
                  Low Stock
                </span>
                <p className="text-xs text-gray-500 mt-1">₹{product.price}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LowStockAlert;
