import React, { useState } from 'react';

const CustomerForm = ({ onAdd, lang }) => {
    const [custForm, setCustForm] = useState({ name: '', phone: '' });
    const [lastPhone, setLastPhone] = useState(''); 
    const [showWA, setShowWA] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        onAdd(custForm);
        setLastPhone(custForm.phone); 
        setShowWA(true);
        setCustForm({ name: '', phone: '' });
        setTimeout(() => setShowWA(false), 10000);
    };

    // ইনপুট বক্সের কমন স্টাইল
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
        marginBottom: '12px',
        fontFamily: "'Inter', sans-serif"
    };

    return (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ marginTop: 0, marginBottom: '20px', fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>
                {lang === 'en' ? 'Add New Client' : 'নতুন কাস্টমার যোগ করুন'}
            </h3>
            
            <div style={{ marginBottom: '5px' }}>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', marginBottom: '6px', display: 'block' }}>
                    {lang === 'en' ? 'Client Name' : 'কাস্টমারের নাম'}
                </label>
                <input 
                    style={inputStyle}
                    placeholder={lang === 'en' ? 'Enter name...' : 'নাম লিখুন...'} 
                    value={custForm.name} 
                    onChange={e => setCustForm({...custForm, name: e.target.value})} 
                    onFocus={(e) => {
                        e.target.style.borderColor = '#7c3aed';
                        e.target.style.background = '#fff';
                        e.target.style.boxShadow = '0 0 0 4px rgba(124, 58, 237, 0.1)';
                    }}
                    onBlur={(e) => {
                        e.target.style.borderColor = '#e2e8f0';
                        e.target.style.background = '#f8fafc';
                        e.target.style.boxShadow = 'none';
                    }}
                    required 
                />
            </div>
            
            <div style={{ marginBottom: '10px' }}>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', marginBottom: '6px', display: 'block' }}>
                    {lang === 'en' ? 'Phone Number' : 'ফোন নম্বর'}
                </label>
                <input 
                    style={inputStyle}
                    placeholder={lang === 'en' ? '01XXXXXXXXX' : '০১XXXXXXXXX'} 
                    value={custForm.phone} 
                    onChange={e => setCustForm({...custForm, phone: e.target.value})} 
                    onFocus={(e) => {
                        e.target.style.borderColor = '#7c3aed';
                        e.target.style.background = '#fff';
                        e.target.style.boxShadow = '0 0 0 4px rgba(124, 58, 237, 0.1)';
                    }}
                    onBlur={(e) => {
                        e.target.style.borderColor = '#e2e8f0';
                        e.target.style.background = '#f8fafc';
                        e.target.style.boxShadow = 'none';
                    }}
                    required 
                />
            </div>

            <button 
                type="submit" 
                style={{ 
                    width: '100%', 
                    padding: '14px', 
                    background: '#7c3aed', 
                    color: 'white', 
                    border: 'none', 
                    borderRadius: '12px', 
                    fontWeight: '700', 
                    fontSize: '16px',
                    cursor: 'pointer',
                    transition: '0.3s',
                    boxShadow: '0 4px 12px rgba(124, 58, 237, 0.25)',
                    marginTop: '10px'
                }}
                onMouseOver={(e) => e.target.style.background = '#6d28d9'}
                onMouseOut={(e) => e.target.style.background = '#7c3aed'}
            >
                {lang === 'en' ? 'Save Contact' : 'কাস্টমার সেভ করুন'}
            </button>
            
            {showWA && (
                <a 
                    href={`https://wa.me/${lastPhone}`} 
                    target="_blank" 
                    rel="noreferrer" 
                    style={{
                        display:'flex', 
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        textAlign:'center', 
                        marginTop:'15px', 
                        color:'#15803d', 
                        textDecoration:'none', 
                        fontWeight:'700', 
                        padding: '12px', 
                        background: '#f0fdf4', 
                        borderRadius: '12px',
                        border: '1px solid #bbf7d0'
                    }}
                > 
                    <span>💬</span> {lang === 'en' ? 'Message on WhatsApp' : 'হোয়াটসঅ্যাপে মেসেজ দিন'}
                </a>
            )}
        </form>
    );
};

export default CustomerForm;