import React, { useState, useEffect, useMemo } from 'react';
import { auth, db } from '../firebase/config';
import { collection, addDoc, onSnapshot, query, orderBy, deleteDoc, doc, serverTimestamp, updateDoc, increment } from 'firebase/firestore';
import { useNavigate, useLocation } from 'react-router-dom';

import SummaryCards from '../components/SummaryCards';
import SearchBar from '../components/SearchBar';
import ProductForm from '../components/ProductForm';
import ProductTable from '../components/ProductTable';
import CustomerForm from '../components/CustomerForm';
import CustomerTable from '../components/CustomerTable';

const Dashboard = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const [activeTab, setActiveTab] = useState(location.state?.activeTab || 'inventory');
    const [lang, setLang] = useState('en');
    const [products, setProducts] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [sales, setSales] = useState([]); 
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const t = {
        en: { stock: 'Stock', clients: 'Clients', inventory: 'Inventory List', directory: 'Client Directory', deleteConfirm: 'Are you sure?' },
        bn: { stock: 'স্টক', clients: 'কাস্টমার', inventory: 'পণ্যের তালিকা', directory: 'কাস্টমার তালিকা', deleteConfirm: 'আপনি কি নিশ্চিত?' }
    };

    useEffect(() => {
        if (location.state?.activeTab) {
             setActiveTab(location.state.activeTab);
        }
    }, [location.state]);

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((user) => { if (!user) navigate('/'); });
        
        const unsubProd = onSnapshot(query(collection(db, 'products'), orderBy('timestamp', 'desc')), (snap) => {
            setProducts(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        });

        const unsubCust = onSnapshot(query(collection(db, 'customers'), orderBy('timestamp', 'desc')), (snap) => {
            setCustomers(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        });

        const unsubSales = onSnapshot(collection(db, 'sales'), (snap) => {
            setSales(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        });

        return () => { unsubscribe(); unsubProd(); unsubCust(); unsubSales(); };
    }, [navigate]);

    // --- ক্যালকুলেশন লজিক ---
    const totalDue = useMemo(() => {
        return customers.reduce((sum, c) => sum + (Number(c.dueAmount) || 0), 0);
    }, [customers]);

    const totalRevenue = useMemo(() => {
        return sales.reduce((sum, s) => sum + (Number(s.totalAmount) || 0), 0);
    }, [sales]);

    const totalProfit = useMemo(() => {
        return sales.reduce((sum, s) => sum + (Number(s.profit) || 0), 0);
    }, [sales]);

    const handleAddProduct = async (productData) => {
        setLoading(true);
        try {
            await addDoc(collection(db, 'products'), {
                name: productData.name,
                shopSource: productData.shopSource || '', 
                buyingPrice: Number(productData.buyingPrice),
                sellingPrice: Number(productData.sellingPrice),
                stock: Number(productData.stock),
                profit: Number(productData.sellingPrice) - Number(productData.buyingPrice),
                timestamp: serverTimestamp()
            });
        } catch (err) { alert(err.message); }
        setLoading(false);
    };

    const handleAddCustomer = async (customerData) => {
        try {
            await addDoc(collection(db, 'customers'), {
                ...customerData,
                dueAmount: 0,
                timestamp: serverTimestamp()
            });
        } catch (err) { alert(err.message); }
    };

    const handleSale = async (customerId, product, saleInfo) => {
        const qty = Number(saleInfo.quantity);
        const totalAmount = Number(product.sellingPrice) * qty;
        const received = Number(saleInfo.received) || 0;
        const dueAmount = totalAmount - received;
        const saleProfit = (Number(product.sellingPrice) - Number(product.buyingPrice)) * qty;

        try {
            setLoading(true);
            await addDoc(collection(db, 'sales'), {
                customerId,
                productId: product.id,
                productName: product.name,
                quantity: qty,
                buyingPrice: Number(product.buyingPrice), 
                unitPrice: Number(product.sellingPrice),
                totalAmount,
                receivedAmount: received,
                dueAmount,
                profit: saleProfit,
                date: new Date().toLocaleDateString('en-GB'), 
                timestamp: serverTimestamp()
            });

            await updateDoc(doc(db, 'products', product.id), {
                stock: increment(-qty)
            });

            await updateDoc(doc(db, 'customers', customerId), {
                dueAmount: increment(dueAmount)
            });

            alert(lang === 'en' ? 'Sale Successful!' : 'বিক্রি সফল হয়েছে!');
        } catch (err) { alert("Error: " + err.message); }
        setLoading(false);
    };

    // --- সংশোধিত ডিলিট ফাংশন যা বকেয়া এবং স্টক আপডেট করবে ---
    const handleDelete = async (id, type) => {
        const confirmMsg = t[lang]?.deleteConfirm || "Are you sure?";
        if (window.confirm(confirmMsg)) {
            try { 
                if (type === 'sales') {
                    const saleData = sales.find(s => s.id === id);
                    if (saleData) {
                        // ১. কাস্টমারের বকেয়া থেকে ডিলিট হওয়া সেলের বকেয়া বাদ দেওয়া
                        const customerRef = doc(db, 'customers', saleData.customerId);
                        await updateDoc(customerRef, {
                            dueAmount: increment(-Number(saleData.dueAmount || 0))
                        });

                        // ২. ইনভেন্টরিতে স্টক ফেরত পাঠানো (যদি এটি বকেয়া পরিশোধের মেসেজ না হয়)
                        if (saleData.productId && saleData.quantity > 0) {
                            const productRef = doc(db, 'products', saleData.productId);
                            await updateDoc(productRef, {
                                stock: increment(Number(saleData.quantity))
                            });
                        }
                    }
                }
                
                // মূল রেকর্ড ডিলিট করা
                await deleteDoc(doc(db, type, id)); 
            } catch (err) { alert("Error: " + err.message); }
        }
    };

    return (
        <div className="dashboard-container">
            <style>{`
                .dashboard-container { min-height: 100vh; background: #fdfcfe; font-family: 'Inter', sans-serif; width: 100%; overflow-x: hidden; }
                .nav-bar { display: flex; justify-content: space-between; align-items: center; padding: 15px 20px; background: white; border-bottom: 1px solid #eee; position: sticky; top: 0; z-index: 100; }
                .main-content { padding: 12px; max-width: 1200px; margin: 0 auto; padding-bottom: 100px; width: 100%; box-sizing: border-box; }
                .layout-grid { display: flex; flex-direction: column; gap: 15px; }
                @media (min-width: 768px) { .layout-grid { display: grid; grid-template-columns: 1fr 2.5fr; gap: 25px; } }
                .card { background: white; padding: 20px; border-radius: 18px; border: 1px solid #f1f5f9; box-shadow: 0 4px 6px rgba(0,0,0,0.02); overflow: hidden; }
                .desktop-tabs { display: none; gap: 10px; margin-bottom: 20px; justify-content: center; }
                .d-tab-btn { padding: 10px 25px; border-radius: 12px; border: 1px solid #e2e8f0; background: white; cursor: pointer; font-weight: 600; transition: 0.2s; }
                .d-tab-btn.active { background: #7c3aed; color: white; border-color: #7c3aed; }
                @media (min-width: 768px) { .desktop-tabs { display: flex; } }
                .bottom-nav { position: fixed; bottom: 0; left: 0; right: 0; height: 70px; background: white; display: flex; justify-content: space-around; align-items: center; border-top: 1px solid #eee; z-index: 1000; }
                .nav-btn { background: none; border: none; color: #64748b; font-size: 12px; font-weight: 600; display: flex; flex-direction: column; align-items: center; cursor: pointer; }
                .nav-btn.active { color: #7c3aed; }
            `}</style>

            <nav className="nav-bar">
                <h2 style={{ color: '#7c3aed', margin: 0, fontSize: '20px', fontWeight: '800' }}>Hishabify <span style={{color: '#a78bfa'}}>Pro</span></h2>
                <div>
                    <button onClick={() => setLang(lang === 'en' ? 'bn' : 'en')} style={{ background: '#f1f5f9', border: 'none', padding: '8px 16px', borderRadius: '20px', cursor: 'pointer', fontWeight: 'bold', color: '#7c3aed', marginRight: '10px' }}>
                        {lang === 'en' ? 'বাংলা' : 'English'}
                    </button>
                    <button onClick={() => auth.signOut()} style={{background: 'none', border: '1px solid #f1f5f9', padding: '8px 12px', borderRadius: '10px', color: '#64748b', fontSize: '12px', cursor: 'pointer'}}>Sign Out</button>
                </div>
            </nav>

            <div className="main-content">
                <SummaryCards 
                    totalProducts={products.length} 
                    lowStock={products.filter(p => p.stock < 5).length} 
                    totalClients={customers.length} 
                    revenue={totalRevenue} 
                    profit={totalProfit} 
                    totalDue={totalDue} 
                    sales={sales}
                    lang={lang} 
                />
                <div className="desktop-tabs">
                    <button className={`d-tab-btn ${activeTab === 'inventory' ? 'active' : ''}`} onClick={() => setActiveTab('inventory')}>📦 {t[lang]?.stock}</button>
                    <button className={`d-tab-btn ${activeTab === 'customers' ? 'active' : ''}`} onClick={() => setActiveTab('customers')}>👥 {t[lang]?.clients}</button>
                </div>
                <div style={{ marginBottom: '20px' }}><SearchBar searchTerm={searchTerm} setSearchTerm={setSearchTerm} activeTab={activeTab} /></div>
                <div className="layout-grid">
                    <div className="card">{activeTab === 'inventory' ? <ProductForm onAdd={handleAddProduct} loading={loading} lang={lang} /> : <CustomerForm onAdd={handleAddCustomer} lang={lang} />}</div>
                    <div className="card" style={{minHeight: '400px'}}>
                        <h3 style={{marginTop: 0, fontSize: '18px', marginBottom: '15px'}}>{activeTab === 'inventory' ? t[lang]?.inventory : t[lang]?.directory}</h3>
                        {activeTab === 'inventory' ? <ProductTable products={products} searchTerm={searchTerm} onDelete={handleDelete} lang={lang} /> : <CustomerTable customers={customers} searchTerm={searchTerm} onDelete={handleDelete} lang={lang} products={products} onSell={handleSale} />}
                    </div>
                </div>
            </div>

            <nav className="bottom-nav">
                <button onClick={() => setActiveTab('inventory')} className={`nav-btn ${activeTab === 'inventory' ? 'active' : ''}`}><span>📦</span>{t[lang]?.stock}</button>
                <button onClick={() => setActiveTab('customers')} className={`nav-btn ${activeTab === 'customers' ? 'active' : ''}`}><span>👥</span>{t[lang]?.clients}</button>
            </nav>
        </div>
    );
};

export default Dashboard;