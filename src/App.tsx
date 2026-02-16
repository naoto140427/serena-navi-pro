import { useState, useEffect } from 'react';
import { CockpitPage } from './pages/CockpitPage';
import { CoPilotPage } from './pages/CoPilotPage';
import { PassengerHub } from './pages/PassengerHub';
import { ModeSelectPage } from './pages/ModeSelectPage';
import { JournalPage } from './pages/JournalPage';
import { useNavStore } from './store/useNavStore';
import { useShallow } from 'zustand/react/shallow';
import { Layout } from './components/layout/Layout';
import { BootSequence } from './components/layout/BootSequence';
import { useWakeLock } from './hooks/useWakeLock';
import { GPSWatcher } from './components/widgets/GPSWatcher';

function App() {
  useWakeLock();
  
  // Storeから必要なものだけを取り出す（最適化：useShallowを使用して必要なプロパティのみを購読）
  const { mode, initializeSync, appMode, setAppMode } = useNavStore(
    useShallow((state) => ({
      mode: state.mode,
      initializeSync: state.initializeSync,
      appMode: state.appMode,
      setAppMode: state.setAppMode,
    }))
  );
  
  const [booted, setBooted] = useState(false);

  // アプリ起動時のデータ同期
  useEffect(() => {
    initializeSync();
  }, [initializeSync]);

  if (!booted) {
    return <BootSequence onComplete={() => setBooted(true)} />;
  }

  // ランチャー画面
  if (appMode === 'launcher') {
    return <ModeSelectPage onSelectMode={(m) => setAppMode(m)} />;
  }

  // ジャーナルモード
  if (appMode === 'journal') {
    return <JournalPage />;
  }

  // ナビゲーションモード (Cockpit / CoPilot / Passenger)
  return (
    <Layout>
      {/* 位置情報監視はNavigationモードでのみ有効にする */}
      <GPSWatcher />
      
      {mode === 'driver' ? <CockpitPage /> : 
       mode === 'passenger' ? <PassengerHub /> : 
       <CoPilotPage />}
    </Layout>
  );
}

export default App;