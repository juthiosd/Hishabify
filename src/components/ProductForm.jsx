import React, { useState } from 'react';

const ProductForm = ({ onAdd, loading, lang }) => {
    const [formData, setFormData] = useState({
        name: '',
        shopSource: '',
        buyingPrice: '',
        sellingPrice: '',
        stock: ''
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if(!formData.name || !formData.buyingPrice || !formData.sellingPrice) {
            return alert(lang === 'en' ? "Please fill required fields" : "অনুগ্রহ করে প্রয়োজনীয় ঘরগুলো পূরণ করুন");
        }
        onAdd(formData);
        setFormData({ name: '', shopSource: '', buyingPrice: '', sellingPrice: '', stock: '' });
    };

    // ইনপুটের প্রিমিয়াম স্টাইল
    const inputStyle = {
        width: '100%',
        padding: '14px 16px',
        borderRadius: '12px',
        border: '1px solid #e2e8f0',
        background: '#f8fafc',
        fontSize: '15px',
        outline: 'none',
        transition: 'all 0.3s ease',
        boxSizing: 'border-box',
    };

    // ফোকাস ইফেক্ট হ্যান্ডেলার
    const handleFocus = (e) => {
        e.target.style.borderColor = '#7c3aed';
        e.target.style.background = '#fff';
        e.target.style.boxShadow = '0 0 0 4px rgba(124, 58, 237, 0.1)';
    };

    const handleBlur = (e) => {
        e.target.style.borderColor = '#e2e8f0';
        e.target.style.background = '#f8fafc';
        e.target.style.boxShadow = 'none';
    };

    return (
        <div style={{ padding: '5px', background: '#fff' }}>
            <h3 style={{ marginTop: 0, marginBottom: '20px', color: '#1e293b', fontSize: '18px', fontWeight: '800' }}>
                {lang === 'en' ? 'Add New Product' : 'নতুন পণ্য যোগ করুন'}
            </h3>
            
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                
                <input 
                    placeholder={lang === 'en' ? "Product Name" : "পণ্যের নাম"}
                    value={formData.name}
                    style={inputStyle}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    onChange={(e) => setFormData({...formData, name: e.target.value})} 
                />

                <input 
                    placeholder={lang === 'en' ? "Shop/Source Name" : "দোকান বা উৎসের নাম"}
                    value={formData.shopSource}
                    style={inputStyle}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    onChange={(e) => setFormData({...formData, shopSource: e.target.value})} 
                />
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <input 
                        type="number" 
                        placeholder={lang === 'en' ? "Buying Price" : "ক্রয়মূল্য"}
                        value={formData.buyingPrice}
                        style={inputStyle}
                        onFocus={handleFocus}
                        onBlur={handleBlur}
                        onChange={(e) => setFormData({...formData, buyingPrice: e.target.value})} 
                    />
                    <input 
                        type="number" 
                        placeholder={lang === 'en' ? "Selling Price" : "বিক্রয়মূল্য"}
                        value={formData.sellingPrice}
                        style={inputStyle}
                        onFocus={handleFocus}
                        onBlur={handleBlur}
                        onChange={(e) => setFormData({...formData, sellingPrice: e.target.value})} 
                    />
                </div>

                <input 
                    type="number" 
                    placeholder={lang === 'en' ? "Initial Stock" : "স্টক পরিমাণ"}
                    value={formData.stock}
                    style={inputStyle}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    onChange={(e) => setFormData({...formData, stock: e.target.value})} 
                />

                <button 
                    type="submit" 
                    disabled={loading}
                    style={{ 
                        background: loading ? '#94a3b8' : '#7c3aed', 
                        color: 'white',
                        padding: '14px',
                        borderRadius: '12px',
                        border: 'none',
                        fontWeight: '700',
                        fontSize: '16px',
                        cursor: loading ? 'not-allowed' : 'pointer',
                        marginTop: '8px',
                        transition: '0.3s',
                        boxShadow: '0 4px 12px rgba(124, 58, 237, 0.25)'
                    }}
                    onMouseOver={(e) => !loading && (e.target.style.background = '#6d28d9')}
                    onMouseOut={(e) => !loading && (e.target.style.background = '#7c3aed')}
                >
                    {loading ? (lang === 'en' ? 'Adding...' : 'যোগ হচ্ছে...') : (lang === 'en' ? 'Add to Stock' : 'স্টকে যোগ করুন')}
                </button>
            </form>
        </div>
    );
};

export default ProductForm;