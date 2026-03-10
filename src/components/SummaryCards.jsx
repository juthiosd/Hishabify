import React, { useState } from 'react';

const SummaryCards = ({ totalProducts, lowStock, totalClients, revenue, profit, totalDue, sales = [], lang = 'en' }) => {
  const [showProfitModal, setShowProfitModal] = useState(false);

  const getPeriodProfit = () => {
    const now = new Date();
    
    // ১. আজকের শুরু (রাত ১২:০০:০০)
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    
    // ২. গত ৭ দিনের শুরু
    const weekLimit = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6).getTime();
    
    // ৩. এই মাসের শুরু (১ তারিখ থেকে)
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    
    // ৪. এই বছরের শুরু (জানুয়ারি ১ থেকে)
    const startOfYear = new Date(now.getFullYear(), 0, 1).getTime();

    const calculate = (limitTimestamp) => {
      if (!sales || !Array.isArray(sales)) return 0;

      return sales.reduce((sum, s) => {
        let saleTime = 0;
        
        // Firestore Timestamp চেক
        if (s.timestamp && typeof s.timestamp.toDate === 'function') {
          saleTime = s.timestamp.toDate().getTime();
        } else if (s.timestamp?.seconds) {
          saleTime = s.timestamp.seconds * 1000;
        } 
        // ডেট ফরম্যাট (D/MM/YYYY) হ্যান্ডলিং
        else if (s.date) {
          const parts = String(s.date).split('/');
          if (parts.length === 3) {
            const day = parseInt(parts[0], 10);
            const month = parseInt(parts[1], 10) - 1;
            const year = parseInt(parts[2], 10);
            saleTime = new Date(year, month, day).getTime();
          }
        }

        // কন্ডিশন চেক: ডাটা যদি পিরিয়ডের ভেতরে থাকে
        if (saleTime >= limitTimestamp) {
          return sum + (Number(s.profit) || 0);
        }
        return sum;
      }, 0);
    };

    return {
      today: calculate(startOfToday),
      weekly: calculate(weekLimit),
      monthly: calculate(startOfMonth),
      yearly: calculate(startOfYear)
    };
  };

  const t = {
    en: { items: 'Items', low: 'Low Stock', clients: 'Clients', profit: 'Total Profit', revenue: 'Total Revenue', due: 'Due', report: 'Profit Report', today: 'Today', week: 'Last 7 Days', month: 'This Month', year: 'This Year', close: 'Close' },
    bn: { items: 'আইটেম', low: 'স্টক কম', clients: 'কাস্টমার', profit: 'মোট লাভ', revenue: 'মোট রেভিনিউ', due: 'বাকি', report: 'লাভের রিপোর্ট', today: 'আজকের লাভ', week: 'গত ৭ দিন', month: 'এই মাস', year: 'এই বছর', close: 'বন্ধ করুন' }
  };

  const labels = t[lang] || t['en'];
  const p = getPeriodProfit();
  const formatNum = (num) => Number(num || 0).toLocaleString();

  return (
    <div className="summary-wrapper">
      <style>{`
        .summary-wrapper { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 20px; width: 100%; }
        @media (min-width: 768px) { .summary-wrapper { grid-template-columns: repeat(3, 1fr); gap: 15px; } }
        .summary-box { background: white; padding: 15px; border-radius: 16px; border: 1px solid #f1f5f9; display: flex; flex-direction: column; box-shadow: 0 1px 3px rgba(0,0,0,0.02); }
        .label { color: #64748b; font-size: 11px; font-weight: 700; text-transform: uppercase; margin-bottom: 5px; }
        .value { font-size: 18px; font-weight: 800; color: #1e293b; }
        .clickable { cursor: pointer; transition: all 0.2s ease; border: 1px solid #dcfce7; }
        .clickable:hover { transform: translateY(-2px); box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1); }
        .modal-overlay { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.6); display: flex; align-items: center; justify-content: center; z-index: 9999; backdrop-filter: blur(8px); }
        .modal-content { background: white; padding: 25px; border-radius: 24px; width: 90%; max-width: 340px; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.2); }
        .row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #f1f5f9; align-items: center; }
        .row span { color: #64748b; font-weight: 600; font-size: 14px; }
        .row strong { color: #1e293b; font-weight: 800; font-size: 15px; }
      `}</style>

      {/* Cards */}
      <div className="summary-box"><span className="label">{labels.items}</span><div className="value">{totalProducts}</div></div>
      <div className="summary-box"><span className="label">{labels.clients}</span><div className="value">{totalClients}</div></div>
      <div className="summary-box" style={{background: lowStock > 0 ? '#fff1f2' : 'white'}}>
        <span className="label">{labels.low}</span>
        <div className="value" style={{color: lowStock > 0 ? '#e11d48' : '#1e293b'}}>{lowStock}</div>
      </div>
      
      <div className="summary-box" style={{background: '#fff1f2', borderColor: '#fecdd3'}}>
        <span className="label" style={{color: '#e11d48'}}>{labels.due}</span>
        <div className="value" style={{color: '#e11d48'}}>SAR {formatNum(totalDue)}</div>
      </div>
      
      <div className="summary-box"><span className="label">{labels.revenue}</span><div className="value">SAR {formatNum(revenue)}</div></div>
      
      <div className="summary-box clickable" style={{background: '#f0fdf4'}} onClick={() => setShowProfitModal(true)}>
        <span className="label" style={{color: '#16a34a'}}>{labels.profit} ✨</span>
        <div className="value" style={{color: '#15803d'}}>SAR {formatNum(profit)}</div>
      </div>

      {/* Report Modal */}
      {showProfitModal && (
        <div className="modal-overlay" onClick={() => setShowProfitModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div style={{textAlign: 'center', marginBottom: '15px'}}>
               <div style={{fontSize: '40px'}}>📈</div>
               <h3 style={{margin: '10px 0 5px 0', color: '#1e293b'}}>{labels.report}</h3>
            </div>
            
            <div className="row"><span>{labels.today}</span><strong>SAR {formatNum(p.today)}</strong></div>
            <div className="row"><span>{labels.week}</span><strong>SAR {formatNum(p.weekly)}</strong></div>
            <div className="row"><span>{labels.month}</span><strong>SAR {formatNum(p.monthly)}</strong></div>
            <div className="row" style={{border:0}}><span>{labels.year}</span><strong>SAR {formatNum(p.yearly)}</strong></div>
            
            <button 
              onClick={() => setShowProfitModal(false)} 
              style={{width:'100%', marginTop:'20px', padding:'14px', borderRadius:'12px', background:'#1e293b', color:'#fff', border:0, fontWeight:'bold', cursor: 'pointer', transition: 'opacity 0.2s'}}
              onMouseOver={e => e.target.style.opacity = '0.9'}
              onMouseOut={e => e.target.style.opacity = '1'}
            >
              {labels.close}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SummaryCards;