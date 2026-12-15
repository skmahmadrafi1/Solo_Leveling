import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { Package } from 'lucide-react';
import PageHeader from '../components/design/PageHeader';
import RimeSurface from '../components/scrolltide/RimeSurface';
import FullstopButton from '../components/scrolltide/FullstopButton';
import { pageTransitionVariants } from '../motion/motionConfig';

const RARITY_COLOR = {
  Common: '#94a3b8',
  Rare: '#38bdf8',
  Epic: '#a855f7',
  Legendary: '#f59e0b'
};

const InventoryPage = () => {
  const [inventory, setInventory] = useState(null);
  const [loading, setLoading] = useState(true);

  const getAuthHeader = () => {
    const token = JSON.parse(localStorage.getItem('user'))?.token;
    return { headers: { Authorization: `Bearer ${token}` } };
  };

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/inventory', getAuthHeader());
      setInventory(res.data);
    } catch {
      toast.error('Failed to load Inventory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleUseItem = async (itemId) => {
    try {
      const res = await axios.post('/api/inventory/use', { itemId }, getAuthHeader());
      toast.success(res.data.message);
      fetchInventory();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to use item.');
    }
  };

  const items = inventory?.items || [];

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{ maxWidth: '1320px', margin: '0 auto', padding: '24px 20px 80px' }}
    >
      <PageHeader
        eyebrow="HUNTER REALM • SYSTEM VAULT"
        title="Inventory & Consumables"
        subtitle="Elixirs, streak protection tokens, and dungeon drops earned through verified activity."
      />

      {loading ? (
        <div style={{ color: '#94a3b8' }}>Opening Inventory...</div>
      ) : items.length === 0 ? (
        <div style={{ padding: '48px', borderRadius: '18px', background: 'rgba(14,18,26,0.88)', border: '1px solid rgba(255,255,255,0.08)', textAlign: 'center', color: '#94a3b8' }}>
          <Package size={32} style={{ color: '#f59e0b', marginBottom: '10px' }} />
          <div style={{ fontSize: '1.1rem', color: '#f8fafc', fontWeight: 600 }}>Your Inventory is Empty</div>
          <p style={{ fontSize: '0.86rem', marginTop: '6px' }}>Clear dungeons and complete quests to acquire RPG loot.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {items.map((entry) => {
            const item = entry.item;
            if (!item) return null;
            const color = RARITY_COLOR[item.rarity] || '#94a3b8';
            return (
              <RimeSurface
                key={item._id}
                frostDensity={0.6}
                style={{
                  padding: '20px',
                  borderRadius: '16px',
                  background: 'rgba(14, 18, 26, 0.9)',
                  border: `1px solid ${color}44`,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '14px'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span style={{ fontSize: '1.8rem' }}>{item.icon || '💎'}</span>
                    <span style={{ padding: '2px 8px', borderRadius: '999px', background: `${color}22`, color, fontSize: '0.7rem', fontWeight: 700 }}>
                      {item.rarity || 'Common'} • x{entry.quantity}
                    </span>
                  </div>
                  <h3 style={{ margin: 0, fontSize: '1.08rem', color: '#f8fafc' }}>{item.name}</h3>
                  <p style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: '6px' }}>{item.description}</p>
                </div>

                <FullstopButton size="sm" variant="amber" onClick={() => handleUseItem(item._id)} style={{ width: '100%' }}>
                  Use Item
                </FullstopButton>
              </RimeSurface>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};

export default InventoryPage;
