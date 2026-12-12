import React, { useEffect, useState } from 'react';
import { invoke } from '@forge/bridge';

const DEMO_ENEMIES = [
  { id: 'SPR-101', summary: 'Critical login crash on Safari', enemyType: 'Bug Swarm', priority: 'High', hp: 2, points: 200 },
  { id: 'SPR-102', summary: 'Last-minute CEO dashboard redesign', enemyType: 'Scope Creep Boss', priority: 'Highest', hp: 3, points: 300 },
  { id: 'SPR-103', summary: 'Update API rate limit docs', enemyType: 'Backlog Drone', priority: 'Medium', hp: 1, points: 100 },
  { id: 'SPR-104', summary: 'Database timeout under load', enemyType: 'Bug Swarm', priority: 'High', hp: 2, points: 200 }
];

function App() {
  const [enemies, setEnemies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [score, setScore] = useState(0);
  const [shield, setShield] = useState(100);
  const [wave, setWave] = useState(1);
  const [log, setLog] = useState('Welcome Commander! Click an enemy threat to fire your Sprint Laser.');
  const [usingDemo, setUsingDemo] = useState(false);

  const loadWave = async () => {
    setLoading(true);
    try {
      const res = await invoke('getEnemies');
      if (res && res.enemies && res.enemies.length > 0) {
        setEnemies(res.enemies);
        setUsingDemo(false);
        setLog(`Wave ${wave}: ${res.enemies.length} live Jira threats detected!`);
      } else {
        setEnemies(DEMO_ENEMIES.map((e) => ({ ...e })));
        setUsingDemo(true);
        setLog(`Wave ${wave}: Training simulation active (no open Jira tickets found).`);
      }
    } catch (err) {
      setEnemies(DEMO_ENEMIES.map((e) => ({ ...e })));
      setUsingDemo(true);
      setLog('Training simulation active.');
    }
    setLoading(false);
  };

  useEffect(() => {
    loadWave();
  }, []);

  useEffect(() => {
    if (loading || enemies.length === 0 || shield <= 0) return;
    const timer = setInterval(() => {
      setShield((prev) => Math.max(0, prev - enemies.length * 2));
    }, 4000);
    return () => clearInterval(timer);
  }, [enemies, loading, shield]);

  const fireLaser = (enemyId) => {
    if (shield <= 0) return;
    setEnemies((prev) =>
      prev
        .map((enemy) => {
          if (enemy.id !== enemyId) return enemy;
          const nextHp = enemy.hp - 1;
          if (nextHp <= 0) {
            setScore((s) => s + enemy.points);
            setLog(`💥 Defeated ${enemy.id} (${enemy.enemyType})! +${enemy.points} pts`);
            return null;
          }
          setLog(`⚡ Hit ${enemy.id}! ${nextHp} HP remaining.`);
          return { ...enemy, hp: nextHp };
        })
        .filter(Boolean)
    );
  };

  const resetGame = () => {
    setScore(0);
    setShield(100);
    setWave(1);
    loadWave();
  };

  const nextWave = () => {
    setWave((w) => w + 1);
    setShield((s) => Math.min(100, s + 20));
    loadWave();
  };

  return (
    <div style={{ fontFamily: 'sans-serif', background: '#0f172a', color: '#f8fafc', minHeight: '100vh', padding: '24px', borderRadius: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #334155', paddingBottom: '16px', marginBottom: '20px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '26px', color: '#38bdf8' }}>🚀 SPRINT DEFENDER</h1>
          <p style={{ margin: '4px 0 0', color: '#94a3b8', fontSize: '14px' }}>
            {usingDemo ? 'Simulation Mode (Create open Jira tickets to fight real issues!)' : 'Live Jira Board Defense Mode'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '16px', textAlign: 'center' }}>
          <div style={{ background: '#1e293b', padding: '10px 18px', borderRadius: '8px' }}>
            <div style={{ fontSize: '11px', color: '#94a3b8' }}>SCORE</div>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#4ade80' }}>{score}</div>
          </div>
          <div style={{ background: '#1e293b', padding: '10px 18px', borderRadius: '8px' }}>
            <div style={{ fontSize: '11px', color: '#94a3b8' }}>SPRINT SHIELD</div>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: shield > 40 ? '#38bdf8' : '#f87171' }}>{shield}%</div>
          </div>
          <div style={{ background: '#1e293b', padding: '10px 18px', borderRadius: '8px' }}>
            <div style={{ fontSize: '11px', color: '#94a3b8' }}>WAVE</div>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#fbbf24' }}>{wave}</div>
          </div>
        </div>
      </div>

      <div style={{ background: '#1e293b', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>📡 <strong>Tactical Log:</strong> {log}</span>
        <span style={{ fontSize: '13px', color: '#c084fc' }}>💡 Tip: Open Rovo Chat (top right in Jira) & ask <strong>Sprint Commander</strong> for strategy!</span>
      </div>

      {shield <= 0 ? (
        <div style={{ textAlign: 'center', padding: '48px', background: '#1e293b', borderRadius: '12px' }}>
          <h2 style={{ color: '#f87171', fontSize: '28px' }}>💥 SPRINT OVERRUN!</h2>
          <p style={{ color: '#cbd5e1' }}>Scope creep and bugs overwhelmed your sprint. Final Score: <strong>{score}</strong></p>
          <button onClick={resetGame} style={{ marginTop: '12px', padding: '12px 24px', fontSize: '16px', background: '#38bdf8', color: '#0f172a', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>
            Restart Sprint Defense
          </button>
        </div>
      ) : loading ? (
        <p style={{ textAlign: 'center', padding: '40px' }}>Scanning Jira board for incoming threats...</p>
      ) : enemies.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px', background: '#1e293b', borderRadius: '12px' }}>
          <h2 style={{ color: '#4ade80', fontSize: '28px' }}>🛡️ WAVE {wave} CLEARED!</h2>
          <p style={{ color: '#cbd5e1' }}>All sprint threats neutralized! Ready for the next wave?</p>
          <button onClick={nextWave} style={{ marginTop: '12px', padding: '12px 24px', fontSize: '16px', background: '#4ade80', color: '#0f172a', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>
            Launch Wave {wave + 1}
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
          {enemies.map((enemy) => (
            <div
              key={enemy.id}
              onClick={() => fireLaser(enemy.id)}
              style={{
                background: '#1e293b',
                border: '2px solid #334155',
                borderRadius: '10px',
                padding: '16px',
                cursor: 'pointer',
                transition: 'transform 0.1s'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontWeight: 'bold', color: '#38bdf8' }}>{enemy.id}</span>
                <span style={{ background: '#7f1d1d', color: '#fca5a5', padding: '2px 8px', borderRadius: '12px', fontSize: '12px' }}>
                  ❤️ {enemy.hp} HP
                </span>
              </div>
              <div style={{ fontSize: '13px', color: '#fbbf24', fontWeight: 'bold', marginBottom: '6px' }}>
                👾 {enemy.enemyType}
              </div>
              <div style={{ fontSize: '14px', color: '#e2e8f0', marginBottom: '12px' }}>
                {enemy.summary}
              </div>
              <div style={{ textAlign: 'center', background: '#0284c7', padding: '8px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px' }}>
                🔫 Click to Fire Laser (+{enemy.points} pts)
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;
