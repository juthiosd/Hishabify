import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const CustomerTable = ({ customers, searchTerm, onDelete, lang = 'en', products, onSell }) => {
    const navigate = useNavigate();
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [saleData, setSaleData] = useState({ productId: '', quantity: 1, received: 0 });

    const filtered = customers.filter(item => 
        item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const text = {
        en: { name: 'NAME', phone: 'PHONE', action: 'ACTION', sell: 'Sell', select: 'Select Product', qty: 'Quantity', pay: 'Paid Amount', confirm: 'Confirm Sale', cancel: 'Cancel', total: 'Total Bill', currentDue: 'Due' },
        bn: { name: 'নাম', phone: 'ফোন নম্বর', action: 'অ্যাকশন', sell: 'বিক্রি', select: 'পণ্য বাছুন', qty: 'পরিমাণ', pay: 'জমা টাকা', confirm: 'বিক্রি নিশ্চিত করুন', cancel: 'বাতিল', total: 'মোট বিল', currentDue: 'বাকি' }
    };

    const t = text[lang] || text['en'];

    // --- ক্যালকুলেশন লজিক (নিশ্চিত করা হয়েছে যেন গুণ হয়, যোগ নয়) ---
    const selectedProduct = products.find(p => p.id === saleData.productId);
    
    // Number() ব্যবহার করা হয়েছে যাতে string concatenation না হয়
    const unitPrice = selectedProduct ? Number(selectedProduct.sellingPrice || 0) : 0;
    const buyingPrice = selectedProduct ? Number(selectedProduct.buyingPrice || 0) : 0;
    const qty = Number(saleData.quantity || 0);
    const received = Number(saleData.received || 0);

    const totalBill = unitPrice * qty; // এখানে সঠিক গুণফল আসবে (যেমন: ২০০০ * ১০ = ২০০০০)
    const remainingDue = totalBill - received;

    const handleSaleSubmit = (e) => {
        e.preventDefault();
        if (!selectedProduct) return alert(lang === 'bn' ? "পণ্য সিলেক্ট করুন!" : "Select a product!");
        
        if (Number(selectedProduct.stock) < qty) {
            return alert(lang === 'bn' ? "পর্যাপ্ত স্টক নেই!" : "Not enough stock!");
        }

        // প্রফিট ক্যালকুলেশন: (একটির লাভ * মোট পরিমাণ)
        const unitProfit = unitPrice - buyingPrice;
        const totalProfit = unitProfit * qty;

        const finalSaleData = {
            productId: selectedProduct.id,
            productName: selectedProduct.name,
            quantity: qty,
            receivedAmount: received,
            totalAmount: totalBill, // এই ভ্যালু ড্যাশবোর্ডের Revenue আপডেট করবে
            profit: totalProfit,      // এই ভ্যালু ড্যাশবোর্ডের Profit আপডেট করবে
            dueAmount: remainingDue,
            unitPrice: unitPrice,
            buyingPrice: buyingPrice,
            date: new Date().toLocaleDateString('en-GB'),
            timestamp: new Date()
        };

        // Dashboard এর handleSale ফাংশন কল করা
        onSell(selectedCustomer.id, selectedProduct, finalSaleData);
        
        // স্টেট রিসেট
        setSelectedCustomer(null);
        setSaleData({ productId: '', quantity: 1, received: 0 });
    };

    return (
        <div style={{ overflowX: 'auto', marginTop: '10px' }}>
            <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 8px' }}>
                <thead>
                    <tr style={{ textAlign: 'left', color: '#94a3b8', fontSize: '13px' }}>
                        <th style={{ padding: '12px 20px' }}>{t.name}</th>
                        <th style={{ padding: '12px 20px' }}>{t.phone}</th>
                        <th style={{ padding: '12px 20px', textAlign: 'right' }}>{t.action}</th>
                    </tr>
                </thead>
                <tbody>
                    {filtered.map(item => (
                        <tr key={item.id} style={{ backgroundColor: '#fff', boxShadow: '0 2px 5px rgba(0,0,0,0.02)' }}>
                            <td 
                                style={{ padding: '16px 20px', fontWeight: '600', color: '#1e293b', cursor: 'pointer', borderRadius: '10px 0 0 10px' }} 
                                onClick={() => navigate(`/client/${item.id}`)}
                            >
                                {item.name} <span style={{fontSize: '10px', marginLeft: '5px'}}>➡️</span>
                            </td>
                            <td style={{ padding: '16px 20px', color: '#64748b' }}>{item.phone}</td>
                            <td style={{ padding: '16px 20px', textAlign: 'right', borderRadius: '0 10px 10px 0' }}>
                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                                    <button 
                                        onClick={() => setSelectedCustomer(item)}
                                        style={{ background: '#7c3aed', color: 'white', border: 'none', padding: '8px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 'bold' }}
                                    >
                                        💰 {t.sell}
                                    </button>
                                    <button className="delete-btn" onClick={() => onDelete(item.id, 'customers')} style={{ padding: '8px', border: 'none', background: 'none', cursor: 'pointer' }}>🗑️</button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* --- Sell Modal --- */}
            {selectedCustomer && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(15, 23, 42, 0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, backdropFilter: 'blur(8px)' }}>
                    <div style={{ background: 'white', padding: '30px', borderRadius: '24px', width: '90%', maxWidth: '440px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
                        <h3 style={{ marginTop: 0, marginBottom: '25px', color: '#1e293b', textAlign: 'center', fontSize: '20px' }}>
                            {t.sell} → <span style={{color: '#7c3aed'}}>{selectedCustomer.name}</span>
                        </h3>
                        
                        <form onSubmit={handleSaleSubmit}>
                            <div style={{ marginBottom: '20px' }}>
                                <label style={{ fontSize: '12px', fontWeight: '800', color: '#64748b', display: 'block', marginBottom: '8px', textTransform: 'uppercase' }}>{t.select}</label>
                                <select 
                                    style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '15px', outline: 'none' }}
                                    required 
                                    value={saleData.productId} 
                                    onChange={e => setSaleData({...saleData, productId: e.target.value})}
                                >
                                    <option value="">---</option>
                                    {products.map(p => (
                                        <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>
                                    ))}
                                </select>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                                <div>
                                    <label style={{ fontSize: '12px', fontWeight: '800', color: '#64748b', display: 'block', marginBottom: '8px', textTransform: 'uppercase' }}>{t.qty}</label>
                                    <input type="number" min="1" value={saleData.quantity} onChange={e => setSaleData({...saleData, quantity: e.target.value})} required style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc', boxSizing: 'border-box' }} />
                                </div>
                                <div>
                                    <label style={{ fontSize: '12px', fontWeight: '800', color: '#64748b', display: 'block', marginBottom: '8px', textTransform: 'uppercase' }}>{t.pay}</label>
                                    <input type="number" value={saleData.received} onChange={e => setSaleData({...saleData, received: e.target.value})} required style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc', boxSizing: 'border-box' }} />
                                </div>
                            </div>

                            {/* বিল সামারি (এখানে রিয়েল-টাইম সঠিক গুণফল দেখাবে) */}
                            <div style={{ background: '#f1f5f9', padding: '15px', borderRadius: '12px', marginBottom: '25px', display: 'flex', justifyContent: 'space-between' }}>
                                <div>
                                    <div style={{ fontSize: '11px', color: '#64748b' }}>{t.total}</div>
                                    <div style={{ fontWeight: 'bold', color: '#1e293b' }}>SAR {totalBill.toLocaleString()}</div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ fontSize: '11px', color: '#64748b' }}>{t.currentDue}</div>
                                    <div style={{ fontWeight: 'bold', color: remainingDue > 0 ? '#e11d48' : '#16a34a' }}>
                                        SAR {remainingDue.toLocaleString()}
                                    </div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '12px' }}>
                                <button type="submit" style={{ flex: 2, padding: '16px', background: '#7c3aed', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 'bold', fontSize: '15px', cursor: 'pointer' }}>{t.confirm} ✅</button>
                                <button type="button" onClick={() => setSelectedCustomer(null)} style={{ flex: 1, background: '#f1f5f9', border: 'none', borderRadius: '12px', color: '#64748b', cursor: 'pointer', fontWeight: '600' }}>{t.cancel}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CustomerTable;