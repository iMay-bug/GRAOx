import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import { Star, Truck, ShoppingCart, Search } from 'lucide-react';

const PRODUCT_IMAGE_FALLBACK = 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=400&h=400&fit=crop';

export const Home = () => {
  const { products, addToCart } = useProducts();
  const [search, setSearch] = useState('');

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(search.toLowerCase()) ||
    product.seller.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors duration-250">
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-emerald-500 to-blue-600 dark:from-emerald-600 dark:to-emerald-800 rounded-2xl p-8 md:p-12 text-white mb-12 shadow-md relative overflow-hidden">
          <div className="absolute inset-0 bg-black/10 mix-blend-multiply"></div>
          <div className="relative z-10">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Encontre os Melhores Produtos Agrícolas</h1>
            <p className="text-lg md:text-xl opacity-90 font-light">Sementes, fertilizantes, defensivos e muito mais para sua lavoura com entrega garantida.</p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-12 relative max-w-2xl">
          <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            placeholder="Buscar produtos ou vendedores..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-6 py-3.5 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-zinc-900 dark:text-white transition-all bg-white shadow-sm"
          />
        </div>

        {/* Products Grid */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map(product => (
              <div
                key={product.id}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 overflow-hidden group flex flex-col"
              >
                {/* Product Image */}
                <Link to={`/product/${product.id}`} className="block relative h-48 overflow-hidden bg-zinc-200 dark:bg-zinc-800">
                  <img
                    src={product.image || PRODUCT_IMAGE_FALLBACK}
                    alt={product.name}
                    onError={(e) => { e.currentTarget.src = PRODUCT_IMAGE_FALLBACK; }}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                </Link>

                {/* Product Info */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <Link to={`/product/${product.id}`} className="block mb-1">
                      <h3 className="text-lg font-bold text-zinc-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 transition line-clamp-1">
                        {product.name}
                      </h3>
                    </Link>

                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-3 font-medium">Por: {product.sellerName || product.seller}</p>

                    {/* Rating */}
                    <div className="flex items-center gap-1.5 mb-4">
                      <div className="flex items-center gap-0.5">
                        <Star size={14} className="fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-semibold text-zinc-900 dark:text-white">{product.rating ? product.rating.toFixed(1) : '5.0'}</span>
                      </div>
                      <span className="text-xs text-zinc-400 dark:text-zinc-500">({product.reviews || 0} avaliações)</span>
                    </div>
                  </div>

                  <div>
                    {/* Price and Shipping */}
                    <div className="mb-5 bg-zinc-50 dark:bg-zinc-950 -mx-5 -mb-5 p-5 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                      <div>
                        <p className="text-xs text-zinc-400 uppercase tracking-wide font-bold">Valor</p>
                        <p className="text-xl font-black text-emerald-600 dark:text-emerald-400">
                          R$ {product.price.toFixed(2)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] text-zinc-400 uppercase tracking-wide font-bold flex items-center gap-1 justify-end">
                          <Truck size={12} /> Frete
                        </p>
                        <p className="text-sm font-bold text-zinc-700 dark:text-zinc-300">
                          R$ {product.shipping.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-2.5 mt-5">
                      <Link
                        to={`/product/${product.id}`}
                        className="flex-1 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-white py-2.5 rounded-xl font-bold transition text-center text-sm"
                      >
                        Ver Detalhes
                      </Link>
                      <button
                        onClick={() => addToCart(product)}
                        className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-2.5 rounded-xl font-bold transition flex items-center justify-center gap-2 text-sm shadow-sm hover:shadow"
                      >
                        <ShoppingCart size={16} />
                        Comprar
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm">
            <p className="text-xl text-zinc-500 dark:text-zinc-400">Nenhum produto cadastrado foi encontrado</p>
            <p className="text-sm text-zinc-400 dark:text-zinc-500 mt-2">Experimente buscar por outros termos.</p>
          </div>
        )}
      </div>
    </div>
  );
};
