import React from 'react';

const ProductTable = ({ products, searchTerm, onDelete, lang }) => {
    // ল্যাঙ্গুয়েজ হ্যান্ডলিং সেফ রাখা হয়েছে যাতে এরর না আসে
    const t = {
        en: { name: 'Name', shop: 'Shop', buy: 'Buy', sell: 'Sell', profit: 'Profit', stock: 'Stock' },
        bn: { name: 'নাম', shop: 'দোকান', buy: 'ক্রয়', sell: 'বিক্রয়', profit: 'লাভ', stock: 'স্টক' }
    };
    const cur = t[lang] || t.en;

    const filtered = products.filter(p => 
        p.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
        p.shopSource?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '500px' }}>
                <thead>
                    <tr style={{ textAlign: 'left', borderBottom: '1px solid #eee', color: '#64748b', fontSize: '13px' }}>
                        <th style={{ padding: '12px 8px' }}>{cur.name}</th>
                        <th>{cur.shop}</th>
                        <th>{cur.buy}</th>
                        <th>{cur.sell}</th>
                        <th>{cur.profit}</th>
                        <th>{cur.stock}</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {filtered.map(p => (
                        <tr key={p.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                            <td style={{ padding: '12px 8px', fontWeight: '600' }}>{p.name}</td>
                            <td style={{ color: '#64748b', fontSize: '13px' }}>{p.shopSource || '-'}</td>
                            <td>{p.buyingPrice}</td>
                            <td style={{ color: '#7c3aed', fontWeight: '700' }}>{p.sellingPrice}</td>
                            <td style={{ color: '#16a34a' }}>{p.profit}</td>
                            <td>
                                <span style={{ 
                                    background: p.stock < 5 ? '#fff1f2' : '#f0fdf4', 
                                    color: p.stock < 5 ? '#e11d48' : '#16a34a',
                                    padding: '2px 8px', borderRadius: '5px', fontSize: '12px', fontWeight: 'bold'
                                }}>
                                    {p.stock} {p.stock < 5 && '⚠️'}
                                </span>
                            </td>
                            <td>
                                <button onClick={() => onDelete(p.id, 'products')} className="delete-btn">🗑️</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default ProductTable;