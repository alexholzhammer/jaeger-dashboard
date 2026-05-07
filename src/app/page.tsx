'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Sidebar, { SectionId } from '@/components/Sidebar';
import OverviewSection from '@/components/OverviewSection';
import LegalSection from '@/components/LegalSection';
import RevierSection from '@/components/RevierSection';
import AbschussSection from '@/components/AbschussSection';
import AnsitzSection from '@/components/AnsitzSection';
import WildbretSection from '@/components/WildbretSection';
import EquipmentSection from '@/components/EquipmentSection';
import HundSection from '@/components/HundSection';
import FinanzenSection from '@/components/FinanzenSection';
import KontakteSection from '@/components/KontakteSection';
import KalenderSection from '@/components/KalenderSection';
import { DashboardData } from '@/lib/types';
import { loadData, saveData } from '@/lib/store';

export default function Home() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [activeSection, setActiveSection] = useState<SectionId>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    setData(loadData());
  }, []);

  const handleChange = useCallback((newData: DashboardData) => {
    setData(newData);
    saveData(newData);
  }, []);

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-4xl mb-3 animate-pulse">🦌</div>
          <p className="text-sm" style={{ color: 'var(--muted)' }}>Lade Jäger Dashboard...</p>
        </div>
      </div>
    );
  }

  const renderSection = () => {
    switch (activeSection) {
      case 'overview': return <OverviewSection data={data} onNavigate={setActiveSection} />;
      case 'legal': return <LegalSection data={data} onChange={handleChange} />;
      case 'revier': return <RevierSection data={data} onChange={handleChange} />;
      case 'abschuss': return <AbschussSection data={data} onChange={handleChange} />;
      case 'ansitz': return <AnsitzSection data={data} onChange={handleChange} />;
      case 'wildbret': return <WildbretSection data={data} onChange={handleChange} />;
      case 'equipment': return <EquipmentSection data={data} onChange={handleChange} />;
      case 'hund': return <HundSection data={data} onChange={handleChange} />;
      case 'finanzen': return <FinanzenSection data={data} onChange={handleChange} />;
      case 'kontakte': return <KontakteSection data={data} onChange={handleChange} />;
      case 'kalender': return <KalenderSection data={data} onChange={handleChange} />;
      default: return <OverviewSection data={data} onNavigate={setActiveSection} />;
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar
        activeSection={activeSection}
        onNavigate={setActiveSection}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      <main
        className="flex-1 transition-all duration-200"
        style={{ marginLeft: sidebarCollapsed ? '64px' : '224px' }}
      >
        <div className="max-w-5xl mx-auto px-6 py-6">
          {renderSection()}
        </div>
      </main>
    </div>
  );
}
