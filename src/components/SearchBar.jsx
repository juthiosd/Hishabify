import React from 'react';

const SearchBar = ({ searchTerm, setSearchTerm, activeTab }) => {
  const styles = {
    searchInput: { 
      width: '100%', 
      padding: '15px', 
      borderRadius: '15px', 
      border: '1px solid #e2e8f0', 
      outline: 'none', 
      fontSize: '15px', 
      boxSizing: 'border-box',
      marginBottom: '20px',
      backgroundColor: '#f8fafc'
    }
  };

  return (
    <div>
      <input 
        type="text" 
        placeholder={`Search ${activeTab === 'inventory' ? 'products' : 'clients'}...`} 
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={styles.searchInput}
      />
    </div>
  );
};

export default SearchBar;