import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '../firebase/config';
import { 
    doc, 
    collection, 
    query, 
    where, 
    onSnapshot, 
    orderBy, 
    addDoc, 
    serverTimestamp, 
    deleteDoc, 
    updateDoc 
} from 'firebase/firestore';

const ClientDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [customer, setCustomer] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [showPayModal, setShowPayModal] = useState(false);
    const [payAmount, setPayAmount] = useState('');
    const [selectedSale, setSelectedSale] = useState(null);

    useEffect(() => {
        if (!id) return;

        const unsubCust = onSnapshot(doc(db, 'customers', id), (docSnap) => {
            if (docSnap.exists()) {
                setCustomer({ id: docSnap.id, ...docSnap.data() });
            }
        });

        const q = query(
            collection(db, 'sales'), 
            where('customerId', '==', id),
            orderBy('timestamp', 'desc')
        );
        
        const unsubSales = onSnapshot(q, (snap) => {
            const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setTransactions(data);
        }, (error) => {
            console.error("Snapshot error:", error);
        });

        return () => {
            unsubCust();
            unsubSales();
        };
    }, [id]);

    // --- ফিক্সড ডিলিট ফাংশন (পুরো সিস্টেম সিঙ্ক করবে) ---
    const handleDelete = async (transaction) => {
        if (!transaction?.id) return;
        
        if (window.confirm("Are you sure? This will adjust the customer's total due and dashboard stats.")) {
            try {
                // ১. সেলস রেকর্ড ডিলিট করা
                await deleteDoc(doc(db, 'sales', transaction.id));

                // ২. বাকি ট্রানজ্যাকশনগুলো থেকে নতুন করে হিসাব বের করা
                const remainingTransactions = transactions.filter(t => t.id !== transaction.id);
                
                let newTotalSales = 0;
                let newTotalProfit = 0;
                let newTotalReceived = 0;

                remainingTransactions.forEach(t => {
                    // যদি 'Due Paid' এন্ট্রি না হয়, তবেই সেটি মেইন সেলস এবং প্রফিটে যোগ হবে
                    if (!t.productName?.includes('Due Paid')) {
                        newTotalSales += Number(t.totalAmount || 0);
                        newTotalProfit += Number(t.profit || 0);
                    }
                    // সব ধরণের ট্রানজ্যাকশনের রিসিভড অ্যামাউন্ট যোগ হবে (পেমেন্ট সহ)
                    newTotalReceived += Number(t.receivedAmount || 0);
                });

                // ৩. কাস্টমারের মেইন প্রোফাইলে ডাটা সিঙ্ক করা
                const customerRef = doc(db, 'customers', id);
                await updateDoc(customerRef, {
                    totalSales: newTotalSales,
                    totalProfit: newTotalProfit,
                    dueAmount: Math.max(0, newTotalSales - newTotalReceived)
                });

                alert("Deleted successfully! Everything is synced.");
            } catch (err) {
                console.error("Delete error:", err);
                alert("Error: " + err.message);
            }
        }
    };

    const handleDuePayment = async () => {
        const amountToPay = Number(payAmount);
        if (!amountToPay || amountToPay <= 0) return alert("Enter valid amount");
        if (!selectedSale) return alert("Please select a product");

        try {
            await addDoc(collection(db, 'sales'), {
                customerId: id,
                productName: `Due Paid: ${selectedSale.productName}`,
                quantity: 0,
                buyingPrice: 0,
                unitPrice: 0,
                totalAmount: 0,
                receivedAmount: amountToPay,
                dueAmount: -amountToPay,
                profit: 0,
                date: new Date().toLocaleDateString('en-GB'),
                timestamp: serverTimestamp()
            });

            const customerRef = doc(db, 'customers', id);
            const currentCustomerDue = Number(customer?.dueAmount) || 0;
            
            await updateDoc(customerRef, {
                dueAmount: Math.max(0, currentCustomerDue - amountToPay)
            });

            const saleRef = doc(db, 'sales', selectedSale.id);
            const currentSaleDue = Number(selectedSale.dueAmount) || 0;
            await updateDoc(saleRef, {
                dueAmount: Math.max(0, currentSaleDue - amountToPay)
            });

            setShowPayModal(false);
            setPayAmount('');
            setSelectedSale(null);
            alert("Payment successful!");
        } catch (err) {
            console.error("Payment error:", err);
            alert("Payment failed: " + err.message);
        }
    };

    const stats = {
        totalSales: transactions.reduce((sum, t) => sum + (Number(t.totalAmount) || 0), 0),
        totalDue: Number(customer?.dueAmount) || 0,
        totalProfit: transactions.reduce((sum, t) => sum + (Number(t.profit) || 0), 0)
    };

    const dueProducts = transactions.filter(t => (Number(t.dueAmount) || 0) > 0);

    if (!customer) return <div style={{ textAlign: 'center', padding: '50px' }}>🔄 Loading Profile...</div>;

    return (
        <div style={{ padding: '15px', maxWidth: '1000px', margin: '0 auto', background: '#f8fafc', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', alignItems: 'center' }}>
                <button 
                    onClick={() => navigate('/dashboard', { state: { activeTab: 'customers' } })}
                    style={{ padding: '10px 18px', borderRadius: '50px', border: 'none', background: '#475569', fontWeight: '700', color: 'white', cursor: 'pointer' }}
                >
                    ← Back
                </button>
                {stats.totalDue > 0 && (
                    <button 
                        onClick={() => { setSelectedSale(null); setPayAmount(''); setShowPayModal(true); }} 
                        style={{ padding: '10px 22px', borderRadius: '50px', border: 'none', background: '#22c55e', color: 'white', fontWeight: '800', cursor: 'pointer' }}
                    >
                        💰 Due Pay
                    </button>
                )}
            </div>

            <div style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)', padding: '25px', borderRadius: '24px', color: 'white', marginBottom: '25px' }}>
                <h1 style={{ margin: 0, fontSize: '28px', fontWeight: '800' }}>{customer.name}</h1>
                <p style={{ margin: '5px 0 0 0', opacity: 0.9 }}>📞 {customer.phone}</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px', marginBottom: '25px' }}>
                <div style={{ background: 'white', padding: '15px', borderRadius: '18px', border: '1px solid #f1f5f9' }}>
                    <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold' }}>TOTAL SALES</div>
                    <div style={{ fontSize: '20px', fontWeight: '800' }}>SAR {stats.totalSales}</div>
                </div>
                <div style={{ background: stats.totalDue > 0 ? '#fff1f2' : 'white', padding: '15px', borderRadius: '18px', border: '1px solid #fecdd3' }}>
                    <div style={{ fontSize: '11px', color: '#e11d48', fontWeight: 'bold' }}>TOTAL DUE</div>
                    <div style={{ fontSize: '20px', fontWeight: '800', color: '#e11d48' }}>SAR {stats.totalDue}</div>
                </div>
                <div style={{ background: '#f0fdf4', padding: '15px', borderRadius: '18px', border: '1px solid #dcfce7' }}>
                    <div style={{ fontSize: '11px', color: '#16a34a', fontWeight: 'bold' }}>TOTAL PROFIT</div>
                    <div style={{ fontSize: '20px', fontWeight: '800', color: '#15803d' }}>SAR {stats.totalProfit}</div>
                </div>
            </div>

            <div style={{ background: 'white', padding: '20px', borderRadius: '24px', border: '1px solid #f1f5f9' }}>
                <h3 style={{ marginTop: 0, marginBottom: '15px', fontWeight: '700' }}>Transaction History</h3>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 10px' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', color: '#94a3b8', fontSize: '11px' }}>
                                <th>Date/Item</th>
                                <th>Amount</th>
                                <th>Paid</th>
                                <th>Due</th>
                                <th>Profit</th>
                                <th style={{ textAlign: 'right' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.map(t => (
                                <tr key={t.id} style={{ background: t.productName?.includes('Due Paid') ? '#f0fdf4' : '#f8fafc', borderRadius: '12px' }}>
                                    <td style={{ padding: '12px 10px' }}>
                                        <div style={{ fontWeight: '700' }}>{t.productName}</div>
                                        <div style={{ fontSize: '11px', color: '#94a3b8' }}>{t.date}</div>
                                    </td>
                                    <td>SAR {t.totalAmount || 0}</td>
                                    <td style={{ color: '#22c55e' }}>+{t.receivedAmount || 0}</td>
                                    <td style={{ color: (t.dueAmount || 0) > 0 ? '#ef4444' : '#22c55e' }}>
                                        {t.dueAmount > 0 ? t.dueAmount : (t.dueAmount < 0 ? 'Payment' : 'Paid')}
                                    </td>
                                    <td>SAR {t.profit || 0}</td>
                                    <td style={{ textAlign: 'right' }}>
                                        <button onClick={() => handleDelete(t)} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '18px' }}>🗑️</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {showPayModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100, backdropFilter: 'blur(4px)' }}>
                    <div style={{ background: 'white', padding: '30px', borderRadius: '28px', width: '90%', maxWidth: '380px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
                        <h3 style={{ marginTop: 0 }}>Receive Payment</h3>
                        <div style={{ marginBottom: '15px' }}>
                            <label style={{ fontSize: '12px', color: '#64748b' }}>Select Product</label>
                            <select 
                                value={selectedSale ? selectedSale.id : ""}
                                onChange={(e) => {
                                    const sale = dueProducts.find(p => p.id === e.target.value);
                                    setSelectedSale(sale);
                                    if(sale) setPayAmount(sale.dueAmount);
                                }}
                                style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', marginTop: '5px' }}
                            >
                                <option value="" disabled>-- Choose a Product --</option>
                                {dueProducts.map(p => (
                                    <option key={p.id} value={p.id}>{p.productName} (Due: {p.dueAmount})</option>
                                ))}
                            </select>
                        </div>
                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ fontSize: '12px', color: '#64748b' }}>Amount (SAR)</label>
                            <input 
                                type="number" 
                                value={payAmount}
                                onChange={(e) => setPayAmount(e.target.value)}
                                style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', marginTop: '5px', fontSize: '16px', fontWeight: 'bold' }}
                            />
                        </div>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button onClick={() => setShowPayModal(false)} style={{ flex: 1, padding: '12px', borderRadius: '10px', border: 'none', background: '#f1f5f9', cursor: 'pointer' }}>Cancel</button>
                            <button onClick={handleDuePayment} style={{ flex: 1, padding: '12px', borderRadius: '10px', border: 'none', background: '#7c3aed', color: 'white', fontWeight: 'bold', cursor: 'pointer' }}>Confirm</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ClientDetails;