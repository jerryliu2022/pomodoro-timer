import { useState, useEffect } from 'react'

const WORK_TIME = 25 * 60;
const BREAK_TIME = 5 * 60;

function App() {
  const [timeLeft, setTimeLeft] = useState(WORK_TIME);
  const [isRunning, setIsRunning] = useState(false);
  const [isWorkTime, setIsWorkTime] = useState(true);
  const [sessionCount, setSessionCount] = useState(0);

  useEffect(() => {
    let interval = null;

    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      // 时间到，播放提示音
      playNotification();

      if (isWorkTime) {
        // 工作结束，开始休息
        setIsWorkTime(false);
        setTimeLeft(BREAK_TIME);
        setSessionCount(prev => prev + 1);
        setIsRunning(false);
      } else {
        // 休息结束，开始工作
        setIsWorkTime(true);
        setTimeLeft(WORK_TIME);
        setIsRunning(false);
      }
    }

    return () => clearInterval(interval);
  }, [isRunning, timeLeft, isWorkTime]);

  const playNotification = () => {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleTimer = () => setIsRunning(!isRunning);

  const resetTimer = () => {
    setIsRunning(false);
    setIsWorkTime(true);
    setTimeLeft(WORK_TIME);
  };

  const skipToBreak = () => {
    setIsRunning(false);
    setIsWorkTime(!isWorkTime);
    setTimeLeft(isWorkTime ? BREAK_TIME : WORK_TIME);
  };

  const progress = isWorkTime
    ? ((WORK_TIME - timeLeft) / WORK_TIME) * 100
    : ((BREAK_TIME - timeLeft) / BREAK_TIME) * 100;

  return (
    <div className={`app ${isWorkTime ? 'work' : 'break'}`}>
      <div className="header">
        <h1>🍅 番茄钟</h1>
      </div>

      <div className="status">
        {isWorkTime ? '🎯 专注时间' : '☕ 休息时间'}
      </div>

      <div className="timer-display">
        <div className="progress-ring">
          <svg width="220" height="220">
            <circle
              className="progress-ring-bg"
              cx="110"
              cy="110"
              r="100"
            />
            <circle
              className="progress-ring-bar"
              cx="110"
              cy="110"
              r="100"
              style={{
                strokeDashoffset: 628 - (628 * progress) / 100,
              }}
            />
          </svg>
          <div className="time">{formatTime(timeLeft)}</div>
        </div>
      </div>

      <div className="controls">
        <button className="btn btn-primary" onClick={toggleTimer}>
          {isRunning ? '⏸️ 暂停' : '▶️ 开始'}
        </button>
        <button className="btn btn-secondary" onClick={resetTimer}>
          🔄 重置
        </button>
        <button className="btn btn-skip" onClick={skipToBreak}>
          {isWorkTime ? '⏭️ 跳过' : '⏭️ 返回'}
        </button>
      </div>

      <div className="stats">
        <div className="stat-item">
          <span className="stat-value">🍅 {sessionCount}</span>
          <span className="stat-label">完成的番茄</span>
        </div>
      </div>

      <div className="tips">
        {isWorkTime
          ? '💡 专注工作，不要分心！'
          : '💡 起来走动一下，放松眼睛～'}
      </div>
    </div>
  );
}

export default App;
